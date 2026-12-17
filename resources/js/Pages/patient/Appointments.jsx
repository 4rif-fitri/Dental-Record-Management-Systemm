
import React, { useEffect, useState } from "react";
import MainLayout from "../../layout/mainLayout";
import AppointmentDetailsModal from "../../components/modal/AppointmentDetailsModal.jsx";
import api from "@/lib/axios.js";
import { route } from "ziggy-js";
import StatisticCard from "@/components/atom/Card.jsx";

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [showPopup, setShowPopup] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [loading, setLoading] = useState(false);

    // Load appointments
    const loadBooking = async () => {
        try {
            setLoading(true);

            const response = await api.get(
                route("getAppointmentPatient")
            );

            console.log("Appointment Data:", response.data);

            setAppointments(response.data ?? []);

        } catch (error) {
            console.error("Failed to load appointment:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBooking();
    }, []);

    // Calculate appointment statistics
    const pendingCount = appointments.filter(
        (item) => item.status?.toLowerCase() === "pending"
    ).length;

    const acceptedCount = appointments.filter(
        (item) => item.status?.toLowerCase() === "approved"
    ).length;

    const rejectedCount = appointments.filter(
        (item) => item.status?.toLowerCase() === "rejected"
    ).length;

    // Status badge
    const getStatusBadge = (status) => {
        switch (status?.toLowerCase()) {
            case "approved":
                return "border border-black bg-[#c5f36a] text-black";

            case "pending":
                return "border border-black bg-yellow-100 text-yellow-800";

            case "rejected":
                return "border border-black bg-red-100 text-red-700";

            default:
                return "border border-black bg-[#f1f0f5] text-black";
        }
    };

    // View appointment
    const handleViewAppointment = (item) => {
        setSelectedAppointment(item);
        setShowPopup(true);
    };

    return (
        <MainLayout>

            {/* Appointment Details Modal */}
            {showPopup && (
                <AppointmentDetailsModal
                    setShowPopup={setShowPopup}
                    appointment={selectedAppointment}
                    loadBooking={loadBooking}
                />
            )}

            <div className="mx-auto space-y-6">

                {/* Appointment Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                    <StatisticCard
                        title="Pending Appointments"
                        number={pendingCount}
                    />

                    <StatisticCard
                        title="Accepted Appointments"
                        number={acceptedCount}
                    />

                    <StatisticCard
                        title="Rejected Appointments"
                        number={rejectedCount}
                    />

                </div>

                {/* Appointment List */}
                <div className="overflow-hidden border border-black bg-white p-4 text-black shadow-[3px_3px_0px_#000]">

                    <h2 className="mb-4 border-b border-black pb-3 text-2xl font-black tracking-tight text-black sm:text-3xl">
                        Appointment List
                    </h2>

                    <div className="overflow-x-auto">

                        <table className="w-full border-collapse text-sm text-black">

                            <thead className="bg-[#f1f0f5] text-black">
                            <tr className="border-b border-black">

                                <th className="px-4 py-3 text-left font-black">
                                    ID
                                </th>

                                <th className="px-4 py-3 text-left font-black">
                                    Date
                                </th>

                                <th className="px-4 py-3 text-left font-black">
                                    Time
                                </th>

                                <th className="hidden px-4 py-3 text-left font-black md:table-cell">
                                    Purpose
                                </th>

                                <th className="px-4 py-3 text-left font-black">
                                    Status
                                </th>

                                <th className="px-4 py-3 text-center font-black">
                                    Action
                                </th>

                            </tr>
                            </thead>

                            <tbody>

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="py-8 text-center font-bold text-gray-500"
                                    >
                                        Loading appointments...
                                    </td>
                                </tr>

                            ) : appointments.length > 0 ? (

                                appointments.map((item, index) => (

                                    <tr key={item.id} className="border-b border-black/20 transition hover:bg-[#f1f0f5]">
                                        <td className="px-4 py-3 font-bold">
                                            {index + 1}
                                        </td>

                                        <td className="px-4 py-3 font-semibold">
                                            {item.appointment?.appointment_date
                                                ? new Date(
                                                    item.appointment.appointment_date
                                                ).toLocaleDateString("en-GB")
                                                : "-"}
                                        </td>

                                        <td className="px-4 py-3 font-semibold">
                                            {item.appointment?.time_slot ?? "-"}
                                        </td>

                                        <td className="hidden px-4 py-3 md:table-cell">
                                            {item.reason ?? "-"}
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className={`inline-block px-3 py-1 text-xs font-bold ${getStatusBadge(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3 text-center">
                                            <button
                                                type="button"
                                                onClick={() => handleViewAppointment(item)}
                                                className="border border-black bg-[#c5f36a] px-4 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                                            >
                                                View
                                            </button>
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td
                                        colSpan="6"
                                        className="py-8 text-center font-semibold text-gray-500"
                                    >
                                        No appointments found.
                                    </td>
                                </tr>

                            )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </MainLayout>
    );
};

export default Appointments;
