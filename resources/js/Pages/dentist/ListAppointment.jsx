
import React, { useState, useEffect } from "react";
import { route } from "ziggy-js";

import MainLayout from "../../layout/mainLayout";
import ErrorMesage from "@/components/atom/ErrorMesage.jsx";
import Loading from "@/components/atom/Loading.jsx";

import AppointmenStatusNone from "@/components/molecules/Appointment/AppointmenStatusNone.jsx";
import AppointmenStatusBooked from "@/components/molecules/Appointment/AppointmenStatusBooked.jsx";
import AppointmentNavigation from "@/components/molecules/Appointment/AppointmentNavigation.jsx";
import AppointmentTableContent from "@/components/molecules/Appointment/AppointmentTableContent.jsx";

import PageTitle from "@/components/atom/PageTitle.jsx";
import Swal from "sweetalert2";
import api from "@/lib/axios";

// ==============================
// GET SUNDAY
// ==============================

const getSunday = (date) => {
    const result = new Date(date);
    const day = result.getDay();

    result.setDate(result.getDate() - day);
    result.setHours(12, 0, 0, 0);

    return result;
};

const getMonday = (date) => {
    const result = new Date(date);
    const day = result.getDay();

    result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
    result.setHours(12, 0, 0, 0);

    return result;
};

// ==============================
// FORMAT DATE
// ==============================

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// ==============================
// FORMAT STATUS
// ==============================

const formatStatus = (status) => {
    if (!status) return "None";

    return status.charAt(0).toUpperCase() +
        status.slice(1).toLowerCase();
};

// ==============================
// LIST APPOINTMENT
// ==============================

const ListAppointment = () => {

    const [daysFromApi, setDaysFromApi] = useState([]);
    const [currentStatus, setCurrentStatus] = useState("None");
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [weekStart, setWeekStart] = useState(() =>
        getMonday(new Date())
    );

    // ==============================
    // FETCH WEEKLY APPOINTMENTS
    // ==============================

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/appointment/getWeeklySchedule",
                {
                    params: {
                        date: formatDate(weekStart),
                    },
                }
            );

            console.log("Weekly API Response:", response);

            // API response:
            // response = {
            //     status: 200,
            //     message: "...",
            //     data: {
            //         week_start: "...",
            //         week_end: "...",
            //         days: [...]
            //     }
            // }

            setDaysFromApi(
                Array.isArray(response.data?.days)
                    ? response.data.days
                    : []
            );

        } catch (error) {
            console.error(
                "Fetch appointment error:",
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load appointments."
            );

            setDaysFromApi([]);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, [weekStart]);

    // ==============================
    // PREVIOUS WEEK
    // ==============================

    const handlePreviousWeek = () => {
        setWeekStart((previous) => {
            const newDate = new Date(previous);

            newDate.setDate(newDate.getDate() - 7);

            return newDate;
        });

        setSelectedAppointment(null);
        setCurrentStatus("None");
    };

    // ==============================
    // NEXT WEEK
    // ==============================

    const handleNextWeek = () => {
        setWeekStart((previous) => {
            const newDate = new Date(previous);

            newDate.setDate(newDate.getDate() + 7);

            return newDate;
        });

        setSelectedAppointment(null);
        setCurrentStatus("None");
    };

    // ==============================
    // GENERATE 6 DAYS
    // SUNDAY - FRIDAY
    // ==============================

    const days = Array.from({ length: 5 }, (_, index) => {

        const date = new Date(weekStart);

        date.setDate(date.getDate() + index);

        const formattedDate = formatDate(date);

        const apiDay = daysFromApi.find(
            (day) => day.date === formattedDate
        );

        return {
            name: date.toLocaleDateString("en-US", {
                weekday: "long",
            }),

            date: formattedDate,

            appointments: apiDay?.appointments || [],
        };
    });

    // ==============================
    // CLICK APPOINTMENT DETAIL
    // ==============================

    const handleClickDetail = (appointment, day, time) => {

        // CASE 1: Empty appointment slot

        if (!appointment) {

            setCurrentStatus("None");

            setSelectedAppointment({
                id: null,
                status: "None",

                date: day.date,
                day: day.name,
                time: time,
            });

            return;
        }

        const status = formatStatus(appointment.status);

        // CASE 2: Available / Unavailable

        if (status === "Available" || status === "Unavailable") {

            setCurrentStatus(status);

            setSelectedAppointment({
                id: appointment.id,
                status: status,

                date: day.date,
                day: day.name,
                time: appointment.time_slot,
            });

            return;
        }

        // CASE 3: Booked

        if (status === "Booked") {

            const booking = appointment.booking;
            const patient = booking?.patient || {};

            setCurrentStatus("Booked");

            setSelectedAppointment({
                id: appointment.id,
                bookingId: booking?.id || null,

                status: status,

                date: day.date,
                day: day.name,
                time: appointment.time_slot,

                patientName: patient.name || "-",
                ic: patient.ic_passport || "-",
                phone: patient.phone_number || "-",
                staffId: patient.student_staff_id || "-",
                category: patient.role || "-",
                gender: patient.gender || "-",
                email: patient.email || "-",

                reason: booking?.reason || "-",
                approval: booking?.status || "None",

                booking: booking || null,
                patient: patient,
            });
        }
    };

    // ==============================
    // UPDATE APPOINTMENT STATUS
    // ==============================

    const handleStatusChange = async (action, value = null) => {

        let response;

        // ==============================
        // SAVE APPOINTMENT
        // ==============================

        if (action === "Save") {

            if (!selectedAppointment) return;

            const result = await Swal.fire({
                title: "Are you sure?",
                text: `Change appointment status to ${value}?`,
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "Yes",
                cancelButtonText: "Cancel",
            });

            if (!result.isConfirmed) return;

            try {

                // CASE 1: CREATE NEW APPOINTMENT

                if (!selectedAppointment.id) {

                    response = await api.post(
                        "/appointment/store",
                        {
                            appointment_date: selectedAppointment.date,
                            time_slot: selectedAppointment.time,
                            status: value.toLowerCase(),
                        }
                    );

                    await Swal.fire(
                        "Success!",
                        "Appointment created successfully.",
                        "success"
                    );

                    await fetchAppointments();

                    setSelectedAppointment(null);
                    setCurrentStatus("None");

                    return;
                }

                // CASE 2: DELETE APPOINTMENT

                if (value === "none" || value === "None") {

                    response = await api.delete(
                        `appointment/delete/${selectedAppointment.id}`
                    );

                } else {

                    // CASE 3: UPDATE APPOINTMENT

                    response = await api.put(
                        `/appointment/update/${selectedAppointment.id}`,
                        {
                            status: value.toLowerCase(),
                        }
                    );
                }

                await Swal.fire(
                    "Success!",
                    "Appointment status updated.",
                    "success"
                );

                await fetchAppointments();

                setSelectedAppointment(null);
                setCurrentStatus("None");

            } catch (error) {

                console.error(
                    "API Error:",
                    error.response?.data || error
                );

                Swal.fire(
                    "Error",
                    error.response?.data?.message ||
                    "Unable to save appointment.",
                    "error"
                );
            }

            return;
        }

        // ==============================
        // ACCEPT / REJECT BOOKING
        // ==============================

        if (!selectedAppointment?.bookingId) {

            Swal.fire(
                "Error",
                "Booking information not found.",
                "error"
            );

            return;
        }

        const bookingAction =
            action === "Accept" ? "accept" : "reject";

        const result = await Swal.fire({
            title: "Are you sure?",
            text: `Do you want to ${bookingAction} this appointment?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes",
            cancelButtonText: "Cancel",
            confirmButtonColor:
                bookingAction === "accept" ? "#16a34a" : "#ef4444",
        });

        if (!result.isConfirmed) return;

        try {

            response = await api.patch(
                route("updateBookingStatus", {
                    id: selectedAppointment.bookingId,
                    action: bookingAction,
                })
            );

            await Swal.fire(
                "Success!",
                `Appointment ${bookingAction}ed successfully.`,
                "success"
            );

            await fetchAppointments();

            setSelectedAppointment(null);
            setCurrentStatus("None");

        } catch (error) {

            console.error(
                "API Error:",
                error.response?.data || error
            );

            Swal.fire(
                "Error",
                error.response?.data?.message ||
                "Unable to update booking.",
                "error"
            );
        }
    };

    const weekEnd = new Date(weekStart);

    weekEnd.setDate(weekEnd.getDate() + 4);

    const handleGenerateWeeklyAppointments = async () => {
        const result = await Swal.fire({
            title: "Generate Weekly Appointments?",
            html: `
            <p>Generate appointment slots for:</p>
            <strong>
                ${formatDate(weekStart)} - ${formatDate(weekEnd)}
            </strong>
        `,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Generate",
            cancelButtonText: "Cancel",
        });

        if (!result.isConfirmed) return;

        try {
            const response = await api.post(
                route("generateAppointments"),
                {
                    start_date: formatDate(weekStart),
                    end_date: formatDate(weekEnd),
                }
            );

            console.log("Generate API Response:", response);

            // Support Axios response and unwrapped response
            const responseBody = response.data ?? response;

            const data = response.data;

            if (
                !data ||
                data.total_created === undefined ||
                data.total_skipped === undefined
            ) {
                console.error("Unexpected response structure:", responseBody);

                throw new Error("Invalid API response structure.");
            }

            await Swal.fire(
                "Success!",
                `Created appointments from ${formatDate(weekStart)} to ${formatDate(weekEnd)}`,
                "success"
            );

            await fetchAppointments();

        } catch (error) {
            console.error(
                "Generate appointment error:",
                error.response?.data || error
            );

            Swal.fire(
                "Error",
                error.response?.data?.message ||
                error.message ||
                "Failed to generate appointments.",
                "error"
            );
        }
    };


    return (
        <MainLayout>
            <div className="min-h-87.5 w-full border border-black bg-white p-3 text-black shadow-[2px_2px_0px_#000] sm:p-4">

                <div className="mb-5 border-b border-black pb-4">
                    <PageTitle title="Appointment List" />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_400px]">

                    <div className="min-w-0">

                        <AppointmentNavigation
                            handlePreviousWeek={handlePreviousWeek}
                            formatDate={formatDate}
                            weekStart={weekStart}
                            weekEnd={weekEnd}
                            handleNextWeek={handleNextWeek}
                        />

                        <div className="mt-3 w-full overflow-x-auto border border-black bg-white">

                            {loading ? (
                                <Loading />
                            ) : error ? (
                                <ErrorMesage error={error} />
                            ) : (
                                <AppointmentTableContent
                                    days={days}
                                    handleClickDetail={handleClickDetail}
                                />
                            )}

                        </div>

                        <div className="mb-3 mt-4 flex justify-end">
                            <button
                                type="button"
                                onClick={handleGenerateWeeklyAppointments}
                                className="border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                            >
                                Generate Weekly Appointments
                            </button>
                        </div>

                    </div>

                    <div className="overflow-hidden border border-black bg-white">

                        <h2 className="border-b border-black bg-[#f1f0f5] px-4 py-3 text-base font-black text-black">
                            Appointment Detail
                        </h2>

                        <div className="space-y-4 p-4">

                            {currentStatus === "Booked" ? (
                                <AppointmenStatusBooked
                                    selectedAppointment={selectedAppointment}
                                    handleStatusChange={handleStatusChange}
                                />
                            ) : (
                                <AppointmenStatusNone
                                    selectedAppointment={selectedAppointment}
                                    handleStatusChange={handleStatusChange}
                                />
                            )}

                        </div>

                    </div>

                </div>

            </div>
        </MainLayout>
    );

};

export default ListAppointment;
