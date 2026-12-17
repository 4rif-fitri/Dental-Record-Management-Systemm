
import React, { useState } from "react";
import PageTitle from "@/components/atom/PageTitle.jsx";
import api from "@/lib/axios.js";
import Swal from "sweetalert2";
import { route } from "ziggy-js";

function Showinput({ label, data, isInput, className = "" }) {
    return (
        <div className="flex flex-col text-black">
            <label className="mb-1 text-sm font-bold">{label}</label>

            {isInput === "Large" ? (
                <textarea
                    readOnly
                    value={data ?? ""}
                    className="h-20 w-full resize-none border border-black bg-white p-3 text-sm text-black outline-none"
                />
            ) : (
                <input
                    readOnly
                    value={data ?? ""}
                    className={`w-full border border-black bg-white px-3 py-2 text-sm text-black outline-none ${className}`}
                />
            )}
        </div>
    );
}

const AppointmentDetailsModal = ({
                                     setShowPopup,
                                     appointment,
                                     loadBooking
                                 }) => {
    const appointmentData = appointment.appointment;

    const appointmentDate = appointmentData?.appointment_date
        ? new Date(appointmentData.appointment_date)
        : null;

    const [cancelling, setCancelling] = useState(false);

    const handleCancel = async () => {
        const result = await Swal.fire({
            title: "Cancel Appointment?",
            text: "Are you sure you want to cancel this appointment?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Cancel",
            cancelButtonText: "No, Keep It",
            confirmButtonColor: "#d33",
            cancelButtonColor: "#6b7280",
            reverseButtons: true
        });

        if (!result.isConfirmed) return;

        try {
            setCancelling(true);

            const response = await api.put(
                route("updateBooking", appointment.id),
                {
                    status: "cancelled"
                }
            );

            console.log("Cancel appointment:", response.data);

            await Swal.fire({
                title: "Cancelled!",
                text: "Your appointment has been cancelled successfully.",
                icon: "success",
                confirmButtonColor: "#16a34a"
            });

            setShowPopup(false);
            loadBooking();

        } catch (error) {
            console.error(
                "Cancel appointment failed:",
                error.response?.data ?? error
            );

            Swal.fire({
                title: "Failed!",
                text: error.response?.data?.message ??
                    "Failed to cancel appointment.",
                icon: "error",
                confirmButtonColor: "#d33"
            });

        } finally {
            setCancelling(false);
        }
    };

    const formattedDate = appointmentDate
        ? appointmentDate.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "UTC"
        })
        : "-";

    const formattedDay = appointmentDate
        ? appointmentDate.toLocaleDateString("en-US", {
            weekday: "long",
            timeZone: "UTC"
        })
        : "-";

    const statusClass = {
        pending: "border border-black bg-yellow-100 text-yellow-800",
        approved: "border border-black bg-[#c5f36a] text-black",
        rejected: "border border-black bg-red-100 text-red-700"
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 text-black">

            <div className="w-11/12 max-w-lg border border-black bg-white p-6 shadow-[4px_4px_0px_#000]">

                <div className="mb-4 border-b border-black pb-3">
                    <PageTitle title={"Appointment Details"} />
                </div>

                <div className="space-y-3">

                    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">

                        <Showinput
                            label="Appointment ID"
                            data={appointmentData?.id}
                        />

                        <Showinput
                            label="Date"
                            data={formattedDate}
                        />

                        <Showinput
                            label="Day"
                            data={formattedDay}
                        />

                        <Showinput
                            label="Time"
                            data={appointmentData?.time_slot}
                        />

                    </div>

                    <div className="w-full">
                        <Showinput
                            label="Purpose"
                            data={appointment.reason}
                            isInput="Large"
                        />
                    </div>

                    <div className="flex w-full items-center gap-4">
                        <label className="text-sm font-bold text-black">
                            Status:
                        </label>

                        <span
                            className={`px-4 py-2 text-xs font-bold ${
                                statusClass[appointment.status?.toLowerCase()]
                                ?? "border border-black bg-[#f1f0f5] text-black"
                            }`}
                        >
                            {appointment.status}
                        </span>
                    </div>

                </div>

                <div className="mt-6 flex w-full justify-end gap-2">

                    <button
                        type="button"
                        className="flex-1 border border-black bg-red-500 px-4 py-2 text-sm font-bold text-white shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={handleCancel}
                        disabled={
                            cancelling ||
                            appointment.status?.toLowerCase() !== "pending"
                        }
                    >
                        {cancelling ? "Cancelling..." : "Cancel"}
                    </button>

                    <button
                        type="button"
                        className="flex-1 border border-black bg-[#f1f0f5] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                        onClick={() => setShowPopup(false)}
                    >
                        Close
                    </button>

                </div>

            </div>
        </div>
    );
};

export default AppointmentDetailsModal;
