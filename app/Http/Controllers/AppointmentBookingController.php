<?php

namespace App\Http\Controllers;

use App\Helpers\ApiResponse;
use App\Models\Appointment;
use App\Models\AppointmentBooking;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AppointmentBookingController extends Controller
{
    public function getAllBooking(){
        $bookings = AppointmentBooking::all();

        return ApiResponse::success("List of all bookings", $bookings)->toJsonResponse();
    }

    public function getBookingById($id){
        $booking = AppointmentBooking::where('id', $id)->with("appointment")->first();

        return ApiResponse::success("Booking Details", $booking)->toJsonResponse();
    }

    public function getAppointmentPatient()
    {
        $patient_id = session()->get('id');

        $response = AppointmentBooking::where("patient_id", $patient_id)
            ->with("appointment")
            ->get();

        return ApiResponse::success("", $response)->toJsonResponse();
    }

    public function generateAppointments(Request $request)
    {
        $dentistId = session('id');

        $validated = $request->validate([
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
        ]);

        $startDate = Carbon::parse($validated['start_date'])->startOfDay();
        $endDate = Carbon::parse($validated['end_date'])->startOfDay();

        // Time slots
        $timeSlots = [
            '08:00',
            '09:00',
            '10:00',
            '11:00',
            '12:00',
            '13:00',
            '14:00',
            '15:00',
            '16:00',
        ];

        $created = [];
        $skipped = [];

        DB::transaction(function () use (
            $dentistId,
            $startDate,
            $endDate,
            $timeSlots,
            &$created,
            &$skipped
        ) {
            for (
                $date = $startDate->copy();
                $date->lte($endDate);
                $date->addDay()
            ) {
                if (
                    $date->dayOfWeek === Carbon::SUNDAY ||
                    $date->dayOfWeek === Carbon::SATURDAY
                ) {
                    continue;
                }

                foreach ($timeSlots as $timeSlot) {

                    $appointment = Appointment::firstOrCreate(
                        [
                            'dentist_id' => $dentistId,
                            'appointment_date' => $date->toDateString(),
                            'time_slot' => $timeSlot,
                        ],
                        [
                            'status' => 'available',
                        ]
                    );

                    if ($appointment->wasRecentlyCreated) {
                        // Appointment baru berjaya dicipta
                        $created[] = $appointment;
                    } else {
                        // Appointment memang sudah wujud
                        // Jangan update atau override status
                        $skipped[] = [
                            'date' => $date->toDateString(),
                            'time_slot' => $timeSlot,
                            'existing_status' => $appointment->status,
                        ];
                    }
                }
            }
        });

        return ApiResponse::success(
            'Appointments generated successfully',
            [
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'total_created' => count($created),
                'total_skipped' => count($skipped),
                'created' => $created,
                'skipped' => $skipped,
            ]
        )->toJsonResponse();
    }

    public function createBooking(Request $request)
    {
        $patientId = session('id');

        // Check patient session
        if (!$patientId) {
            return response()->json([
                'status' => 401,
                'message' => 'Please login first.',
                'data' => null
            ], 401);
        }

        $validated = $request->validate([
            'appointment_id' => [
                'required',
                'integer',
                'exists:appointments,id'
            ],
            'reason' => [
                'nullable',
                'string',
                'max:255'
            ],
        ]);

        try {

            $result = DB::transaction(function () use ($validated, $patientId) {

                DB::table('users')
                    ->where('id', $patientId)
                    ->lockForUpdate()
                    ->first();


                $appointment = Appointment::where(
                    'id',
                    $validated['appointment_id']
                )
                    ->lockForUpdate()
                    ->first();

                if (!$appointment) {
                    return [
                        'conflict' => true,
                        'message' => 'Appointment not found.'
                    ];
                }

                $existingBooking = $appointment->bookings()
                    ->whereIn('status', ['pending', 'approved'])
                    ->exists();

                if ($existingBooking) {
                    return [
                        'conflict' => true,
                        'message' => 'This appointment slot is already booked.'
                    ];
                }

                $existingBookingForDay = Appointment::whereDate(
                    'appointment_date',
                    $appointment->appointment_date
                )
                    ->whereHas('bookings', function ($query) use ($patientId) {

                        $query->where('patient_id', $patientId)
                            ->whereIn('status', ['pending', 'approved']);

                    })
                    ->exists();

                if ($existingBookingForDay) {
                    return [
                        'conflict' => true,
                        'message' => 'You already have an appointment booking on this day. Please choose another date.'
                    ];
                }

                $booking = $appointment->bookings()->create([
                    'patient_id' => $patientId,
                    'status' => 'pending',
                    'reason' => $validated['reason'] ?? null,
                ]);

                $appointment->update([
                    'status' => 'booked'
                ]);


                return [
                    'conflict' => false,
                    'booking' => $booking->load('patient', 'appointment')
                ];

            }, 5);

            if ($result['conflict']) {
                return response()->json([
                    'status' => 422,
                    'message' => $result['message'],
                    'data' => null
                ], 422);
            }


            return ApiResponse::success(
                200,
                $result['booking']
            )->toJsonResponse();


        } catch (\Throwable $e) {

            \Log::error('Create Booking Error: ' . $e->getMessage());

            return response()->json([
                'status' => 500,
                'message' => 'Failed to create appointment booking.',
                'data' => null
            ], 500);
        }
    }

    public function updateBooking(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:approved,rejected,cancelled',
        ]);

        $booking = AppointmentBooking::with('appointment')->findOrFail($id);

        if (
            $validated['status'] === 'cancelled' &&
            $booking->status !== 'pending'
        ) {
            return ApiResponse::error(
                "Only pending appointments can be cancelled."
            )->toJsonResponse();
        }

        DB::transaction(function () use ($booking, $validated) {

            $booking->status = $validated['status'];
            $booking->save();

            $booking->appointment->update([
                'status' => 'available'
            ]);

        });

        return ApiResponse::success(
            "Booking updated successfully.",
            $booking->load('appointment')
        )->toJsonResponse();
    }


    public function getWeeklySchedule(Request $request)
    {
        $validated = $request->validate([
            'date' => ['required', 'date'],
        ]);

        $dentistId = session('id');

        // Sunday - Friday
        $startDate = Carbon::parse($validated['date'])
            ->startOfWeek(Carbon::SUNDAY);

        $endDate = $startDate->copy()->addDays(5);

        $appointments = Appointment::with([
            'bookings' => function ($query) {
                $query->whereIn('status', [
                    'pending',
                    'accepted'
                ])->with('patient');
            }
        ])
            ->where('dentist_id', $dentistId)
            ->whereBetween('appointment_date', [
                $startDate->toDateString(),
                $endDate->toDateString()
            ])
            ->select([
                'id',
                'appointment_date',
                'status',
                'time_slot'
            ])
            ->orderBy('appointment_date')
            ->orderBy('time_slot')
            ->get();

        $groupedAppointments = $appointments
            ->groupBy(function ($appointment) {
                return $appointment->getRawOriginal('appointment_date');
            })
            ->map(function ($items, $date) {

                return [
                    'date' => $date,
                    'day' => Carbon::parse($date)->format('l'),

                    'appointments' => $items->map(function ($item) {

                        $booking = $item->bookings->first();

                        if ($item->status === 'unavailable') {
                            $status = 'unavailable';
                        } elseif ($booking) {
                            $status = 'booked';
                        } else {
                            $status = 'available';
                        }

                        return [
                            'id' => $item->id,
                            'status' => $status,
                            'time_slot' => $item->time_slot,

                            'booking' => $booking ? [
                                'id' => $booking->id,
                                'status' => $booking->status,
                                'reason' => $booking->reason,

                                'patient' => $booking->patient ? [
                                    'id' => $booking->patient->id,
                                    'name' => $booking->patient->name,
                                    'ic_passport' => $booking->patient->ic_passport,
                                    'phone_number' => $booking->patient->phone_number,
                                    'student_staff_id' => $booking->patient->student_staff_id,
                                    'gender' => $booking->patient->gender,
                                    'email' => $booking->patient->email,
                                    'role' => $booking->patient->role,
                                ] : null,

                            ] : null
                        ];

                    })->values()
                ];

            })->values();

        $response = [
            'week_start' => $startDate->toDateString(),
            'week_end' => $endDate->toDateString(),
            'days' => $groupedAppointments
        ];

        return ApiResponse::success(
            "Weekly appointment retrieved successfully",
            $response
        )->toJsonResponse();
    }


    public function getDailyAppointmentWithStatus(Request $request)
    {
        $validated = $request->validate([
            'date' => ['required', 'date'],
        ]);

        $dentistId = session('id');

        $appointments = Appointment::with([
            'bookings' => function ($query) {
                $query->whereIn('status', [
                    'pending',
                    'approved'
                ]);
            }
        ])
            ->whereDate('appointment_date', $validated['date'])
            ->orderBy('time_slot')
            ->get();

        $response = $appointments->map(function ($appointment) {

            $booking = $appointment->bookings->first();

            if ($appointment->status === 'unavailable') {
                $status = 'unavailable';
            } elseif ($booking) {
                $status = 'booked';
            } else {
                $status = 'available';
            }

            return [
                'id' => $appointment->id,
                'status' => $status,
                'time_slot' => $appointment->time_slot,
            ];

        })->values();

        return ApiResponse::success(
            "Daily appointment retrieved successfully",
            $response
        )->toJsonResponse();
    }

    public function updateBookingStatus(Request $request, $id, $action)
    {
        $validated = validator(
            ['action' => $action],
            ['action' => 'required|in:accept,reject']
        )->validate();

        $booking = AppointmentBooking::findOrFail($id);

        $booking->status = $action === 'accept'
            ? 'accepted'
            : 'rejected';

        $booking->save();

        return ApiResponse::success(
            "Booking status updated successfully",
            $booking
        )->toJsonResponse();
    }

    public function deleteBooking($id)
    {
        AppointmentBooking::destroy($id);

        return ApiResponse::success("Booking deleted successfully",)->toJsonResponse();
    }
}
