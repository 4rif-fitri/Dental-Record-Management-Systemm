
import React, { useEffect, useState } from "react";
import MainLayout from "../../layout/mainLayout";
import api from "@/lib/axios.js";
import { route } from "ziggy-js";
import Swal from "sweetalert2";
import { usePage } from "@inertiajs/react";

const Booking = () => {
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedTime, setSelectedTime] = useState("");
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [appointments, setAppointments] = useState([]);
    const [isLoadingAppointments, setIsLoadingAppointments] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [patientDetails, setPatientDetails] = useState(null);
    const [consentAlreadySigned, setConsentAlreadySigned] = useState(null);

    const { auth } = usePage().props;
    const userId = auth?.user?.id;

    const timeSlots = [
        "08:00", "09:00", "10:00",
        "11:00", "12:00", "13:00",
        "14:00", "15:00", "16:00",
    ];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const month = currentMonth.getMonth();
    const year = currentMonth.getFullYear();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const startOffset = (firstDay + 6) % 7;

    const weekdays = [
        "MON", "TUE", "WED", "THU",
        "FRI", "SAT", "SUN"
    ];

    const formatDate = (date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");

        return `${y}-${m}-${d}`;
    };

    const normalizeTime = (time) => {
        if (!time) return "";

        const value = String(time).trim();

        const match = value.match(
            /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i
        );

        if (!match) return value;

        let hour = Number(match[1]);
        const minute = match[2];
        const period = match[3]?.toUpperCase();

        if (period === "PM" && hour !== 12) {
            hour += 12;
        }

        if (period === "AM" && hour === 12) {
            hour = 0;
        }

        return `${String(hour).padStart(2, "0")}:${minute}`;
    };

    const formatDisplayTime = (time) => {
        if (!time) return "-";

        const normalized = normalizeTime(time);
        const [hour, minute] = normalized.split(":");

        const h = Number(hour);
        const period = h >= 12 ? "PM" : "AM";
        const displayHour = h % 12 || 12;

        return `${displayHour}:${minute} ${period}`;
    };

    const extractAppointments = (response) => {
        if (Array.isArray(response.data)) {
            return response.data;
        }

        if (Array.isArray(response.data?.data)) {
            return response.data.data;
        }

        return [];
    };

    const fetchAppointments = async (date) => {
        if (!date) {
            setAppointments([]);
            return;
        }

        try {
            setIsLoadingAppointments(true);

            const response = await api.get(
                route("getAppointmentsByDate", {
                    date: date
                })
            );

            const data = extractAppointments(response);
            setAppointments(data);

        } catch (error) {
            setAppointments([]);

            Swal.fire({
                title: "Error",
                text: "Unable to load appointment slots.",
                icon: "error"
            });

        } finally {
            setIsLoadingAppointments(false);
        }
    };

    // Fetch patient details and consent
    useEffect(() => {
        if (!userId) return;

        let ignore = false;

        const fetchData = async () => {
            try {
                const patientResponse = await api.get(
                    route("getPatientById", { id: userId })
                );

                if (!ignore) {
                    setPatientDetails(patientResponse.data);
                }

                const consentResponse = await api.get(
                    route("checkConsent")
                );

                console.log(consentResponse);

                if (!ignore) {
                    setConsentAlreadySigned(consentResponse.data);
                }

            } catch (error) {
                console.error("API Error:", error.response?.status);
                console.error("API URL:", error.config?.url);
            }
        };

        fetchData();

        return () => {
            ignore = true;
        };

    }, [userId]);

    // Load appointments when selected date changes
    useEffect(() => {
        setSelectedTime("");
        setAppointments([]);

        if (!selectedDate) return;

        let ignore = false;

        const loadAppointments = async () => {
            try {
                setIsLoadingAppointments(true);

                const response = await api.get(
                    route("getAppointmentsByDate", {
                        date: selectedDate
                    })
                );

                const data = extractAppointments(response);

                if (!ignore) {
                    setAppointments(data);
                }

            } catch (error) {
                console.error(error);

                if (!ignore) {
                    setAppointments([]);
                }

            } finally {
                if (!ignore) {
                    setIsLoadingAppointments(false);
                }
            }
        };

        loadAppointments();

        return () => {
            ignore = true;
        };

    }, [selectedDate]);

    const getSlotAppointment = (time) => {
        return appointments.find((appointment) => {
            return (
                normalizeTime(appointment.time_slot) ===
                normalizeTime(time)
            );
        });
    };

    const isSlotAvailable = (time) => {
        const appointment = getSlotAppointment(time);

        if (!appointment) return false;

        const status = appointment.status?.toLowerCase();

        const activeBookings = Number(
            appointment.active_bookings_count ?? 0
        );

        return (
            status === "available" &&
            activeBookings === 0
        );
    };

    const getSlotStatus = (time) => {
        const appointment = getSlotAppointment(time);

        if (!appointment) return "Unavailable";

        const status = appointment.status?.toLowerCase();

        const activeBookings = Number(
            appointment.active_bookings_count ?? 0
        );

        if (activeBookings > 0 || status === "booked") {
            return "Booked";
        }

        if (status === "available") {
            return "Available";
        }

        if (status === "unavailable") {
            return "Unavailable";
        }

        return "Unavailable";
    };

    const handleTimeChange = (time) => {
        if (!isSlotAvailable(time)) return;

        setSelectedTime(time);
    };

    const handleDateChange = (event) => {
        setSelectedDate(event.target.value);
        setSelectedTime("");
    };

    const changeMonth = (direction) => {
        setCurrentMonth((prev) => {
            return new Date(
                prev.getFullYear(),
                prev.getMonth() + direction,
                1
            );
        });
    };

    const renderCalendarDays = () => {
        const calendarDays = [];

        for (let i = 0; i < startOffset; i++) {
            calendarDays.push(
                <div
                    key={`empty-${i}`}
                    className="h-10"
                />
            );
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateString = formatDate(date);

            const isPast = date < today;
            const isSelected = selectedDate === dateString;
            const isToday = formatDate(today) === dateString;

            calendarDays.push(
                <button
                    key={day}
                    type="button"
                    disabled={isPast}
                    onClick={() => {
                        setSelectedDate(dateString);
                        setSelectedTime("");
                    }}
                    className={`
                        relative flex h-10 w-full items-center justify-center
                        border text-sm font-bold transition
                        ${isSelected
                        ? "border-black bg-[#c5f36a] text-black shadow-[2px_2px_0px_#000]"
                        : isPast
                            ? "cursor-not-allowed border-transparent text-gray-300"
                            : "border-transparent text-black hover:border-black hover:bg-[#f1f0f5]"
                    }
                        ${isToday && !isSelected
                        ? "border-black bg-[#f1f0f5]"
                        : ""
                    }
                    `}
                >
                    {day}
                </button>
            );
        }

        return calendarDays;
    };

    const formattedSelectedDate = selectedDate
        ? new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
            "en-MY",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        )
        : "Please select a date";

    // Submit booking
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!consentAlreadySigned) {
            Swal.fire({
                title: "Warning",
                text: "Please sign the consent form first.",
                icon: "warning"
            });

            return;
        }

        if (isSubmitting) return;

        if (!selectedDate || !selectedTime) {
            Swal.fire({
                title: "Warning",
                text: "Please select an appointment date and time.",
                icon: "warning"
            });

            return;
        }

        const appointment = getSlotAppointment(selectedTime);

        if (!appointment || !isSlotAvailable(selectedTime)) {
            await Swal.fire({
                title: "Unavailable",
                text: "This appointment slot is no longer available.",
                icon: "error"
            });

            setSelectedTime("");
            await fetchAppointments(selectedDate);

            return;
        }

        // Confirmation modal with reason dropdown
        const confirmation = await Swal.fire({
            title: "Confirm Appointment?",

            html: `
                <div style="text-align: left; margin-bottom: 15px;">
                    <p style="margin-bottom: 8px;">
                        <strong>Date:</strong> ${formattedSelectedDate}
                    </p>

                    <p style="margin-bottom: 8px;">
                        <strong>Time:</strong> ${formatDisplayTime(selectedTime)}
                    </p>
                </div>
            `,

            input: "select",

            inputOptions: {
                "Dental Check-up": "Dental Check-up",
                "Tooth Sensitivity": "Tooth Sensitivity",
                "Broken Tooth": "Broken Tooth",
                "Other": "Other"
            },

            inputPlaceholder: "Select Appointment Reason",

            inputAttributes: {
                "aria-label": "Select Appointment Reason"
            },

            inputValidator: (value) => {
                if (!value) {
                    return "Please select an appointment reason.";
                }
            },

            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Confirm Booking",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#c5f36a",
            cancelButtonColor: "#6b7280",
            reverseButtons: true
        });

        if (!confirmation.isConfirmed) return;

        // Get selected reason from modal
        const selectedReason = confirmation.value;

        try {
            setIsSubmitting(true);

            const response = await api.post(
                route("createBooking"),
                {
                    appointment_id: appointment.id,
                    reason: selectedReason
                }
            );

            await Swal.fire({
                title: "Booking Successful!",
                text: "Your appointment booking has been submitted.",
                icon: "success",
                confirmButtonColor: "#c5f36a"
            });

            setSelectedTime("");

            await fetchAppointments(selectedDate);

        } catch (error) {
            const message =
                error.response?.data?.message ??
                "Unable to create appointment booking.";

            await Swal.fire({
                title: "Booking Failed",
                text: message,
                icon: "error",
                confirmButtonColor: "#dc2626"
            });

            await fetchAppointments(selectedDate);
            setSelectedTime("");

        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <MainLayout>

            <div className="mx-auto overflow-hidden border border-black bg-white text-black shadow-[3px_3px_0px_#000]">

                <form onSubmit={handleSubmit} className="p-5 sm:p-8 lg:p-10">

                    {/* PAGE TITLE */}
                    <div>
                        <h2 className="mt-2 text-2xl font-black tracking-tight text-black sm:text-3xl">
                            Book Appointment
                        </h2>

                        <p className="mt-2 text-sm font-medium text-gray-600">
                            Select your preferred appointment date and time.
                        </p>
                    </div>

                    {/* APPOINTMENT DATE & TIME */}
                    <section className="mt-6 border-t border-black pt-8">

                        <div className="mb-6">
                            <h3 className="text-lg font-black text-black">
                                Appointment Date & Time
                                <span className="ml-1 text-red-500">*</span>
                            </h3>

                            <p className="mt-1 text-sm text-gray-600">
                                Choose an available date and appointment time.
                            </p>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">

                            {/* CALENDAR */}
                            <div className="border border-black bg-white p-4 shadow-[2px_2px_0px_#000] sm:p-5">

                                <label
                                    htmlFor="appointmentDate"
                                    className="mb-2 block text-sm font-bold text-black"
                                >
                                    Selected date
                                </label>

                                <input
                                    id="appointmentDate"
                                    type="date"
                                    value={selectedDate}
                                    min={formatDate(today)}
                                    onChange={handleDateChange}
                                    className="w-full border border-black bg-white px-3 py-2 text-sm font-semibold text-black outline-none focus:bg-[#f1f0f5]"
                                    required
                                />

                                <div className="mt-5 flex items-center justify-between gap-2">

                                    <button
                                        type="button"
                                        onClick={() => changeMonth(-1)}
                                        disabled={
                                            currentMonth.getFullYear() === today.getFullYear() &&
                                            currentMonth.getMonth() <= today.getMonth()
                                        }
                                        className="border border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000] transition hover:bg-[#f1f0f5] disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Previous
                                    </button>

                                    <h4 className="text-sm font-black text-black">
                                        {currentMonth.toLocaleDateString(
                                            "en-US",
                                            {
                                                month: "long",
                                                year: "numeric"
                                            }
                                        )}
                                    </h4>

                                    <button
                                        type="button"
                                        onClick={() => changeMonth(1)}
                                        className="border border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000] transition hover:bg-[#f1f0f5]"
                                    >
                                        Next
                                    </button>

                                </div>

                                <div className="mt-4 grid grid-cols-7 gap-1">
                                    {weekdays.map((day) => (
                                        <div
                                            key={day}
                                            className="py-2 text-center text-[10px] font-black text-gray-500 sm:text-xs"
                                        >
                                            {day}
                                        </div>
                                    ))}
                                </div>

                                <div className="grid grid-cols-7 gap-1">
                                    {renderCalendarDays()}
                                </div>

                            </div>

                            {/* TIME SLOTS */}
                            <div className="border border-black bg-white p-4 shadow-[2px_2px_0px_#000] sm:p-5">

                                <div className="mb-5">
                                    <p className="text-xs font-black uppercase tracking-wide text-gray-500">
                                        Selected Date
                                    </p>

                                    <h4 className="mt-2 text-base font-black text-black">
                                        {formattedSelectedDate}
                                    </h4>
                                </div>

                                <p className="mb-3 text-sm font-black text-black">
                                    Available Time Slots
                                </p>

                                {isLoadingAppointments && (
                                    <div className="flex items-center justify-center gap-2 py-8 text-sm font-semibold text-gray-600">
                                        <span className="loading loading-spinner loading-sm" />
                                        Loading appointments...
                                    </div>
                                )}

                                {!isLoadingAppointments && (
                                    <div className="grid grid-cols-2 gap-3">

                                        {timeSlots.map((time) => {
                                            const available = isSlotAvailable(time);
                                            const isSelected = selectedTime === time;
                                            const status = getSlotStatus(time);

                                            return (
                                                <button
                                                    key={time}
                                                    type="button"
                                                    disabled={!selectedDate || !available}
                                                    onClick={() => handleTimeChange(time)}
                                                    className={`
                                                        border px-3 py-3 text-sm font-bold transition
                                                        ${!selectedDate
                                                        ? "cursor-not-allowed border-gray-200 bg-[#f1f0f5] text-gray-400"
                                                        : !available
                                                            ? "cursor-not-allowed border-black bg-red-100 text-red-700"
                                                            : isSelected
                                                                ? "border-black bg-[#c5f36a] text-black shadow-[2px_2px_0px_#000]"
                                                                : "border-black bg-white text-black shadow-[2px_2px_0px_#000] hover:bg-[#f1f0f5]"
                                                    }
                                                    `}
                                                >

                                                    <span className="block">
                                                        {formatDisplayTime(time)}
                                                    </span>

                                                    <span className="mt-1 block text-[10px] font-semibold">
                                                        {!selectedDate
                                                            ? "Select date"
                                                            : status}
                                                    </span>

                                                </button>
                                            );
                                        })}

                                    </div>
                                )}

                                {!selectedDate && (
                                    <p className="mt-4 border border-black bg-yellow-100 p-2 text-xs font-semibold text-yellow-800">
                                        Please select an appointment date first.
                                    </p>
                                )}

                                {selectedDate &&
                                    !isLoadingAppointments &&
                                    !timeSlots.some(isSlotAvailable) && (
                                        <p className="mt-4 border border-black bg-red-100 p-2 text-xs font-semibold text-red-700">
                                            No available time slots for this date.
                                        </p>
                                    )}

                                <div className="mt-5 flex flex-wrap gap-4 text-xs">

                                    <div className="flex items-center gap-2">
                                        <span className="h-3 w-3 border border-black bg-[#c5f36a]" />
                                        <span className="font-semibold text-gray-700">
                                            Available
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className="h-3 w-3 border border-black bg-red-200" />
                                        <span className="font-semibold text-gray-700">
                                            Booked / Unavailable
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className="h-3 w-3 border border-black bg-black" />
                                        <span className="font-semibold text-gray-700">
                                            Selected
                                        </span>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </section>

                    {/* SUBMIT BUTTON */}
                    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-black pt-6 sm:flex-row sm:items-center sm:justify-between">

                        <div />

                        <button
                            type="submit"
                            disabled={
                                !selectedDate ||
                                !selectedTime ||
                                isLoadingAppointments ||
                                isSubmitting
                            }
                            className="border border-black bg-[#c5f36a] px-8 py-3 text-sm font-black text-black shadow-[3px_3px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSubmitting
                                ? "Submitting..."
                                : "Submit Appointment"}
                        </button>

                    </div>

                </form>

            </div>

        </MainLayout>
    );
};

export default Booking;
