
import React, { useState } from "react";
import Swal from "sweetalert2";
import { route } from "ziggy-js";
import api from "@/lib/axios.js";

const RegisterQueueModal = ({ setShowPopup, onSuccess }) => {

    const [keyword, setKeyword] = useState("");
    const [patient, setPatient] = useState(null);

    const [isSearching, setIsSearching] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const [searched, setSearched] = useState(false);

    // Search Patient and Check Booking
    const handleSearch = async () => {

        if (!keyword.trim()) {
            Swal.fire({
                icon: "warning",
                title: "Input Required",
                text: "Please enter patient information."
            });
            return;
        }

        try {
            setIsSearching(true);
            setPatient(null);
            setSearched(false);

            const response = await api.get(
                route("getQueuePatientSearch"),
                {
                    params: {
                        keyword: keyword.trim()
                    }
                }
            );

            console.log("Search response:", response.data);

            const result = response.data;

            if (result?.patient) {
                setPatient({
                    ...result.patient,
                    has_booking: result.has_booking,
                    booking: result.booking
                });
            } else {
                setPatient(null);
            }

            setSearched(true);

        } catch (error) {
            console.error(
                "Search patient error:",
                error.response?.data || error.message
            );

            Swal.fire({
                icon: "error",
                title: "Search Error",
                text: "Unable to search patient."
            });

        } finally {
            setIsSearching(false);
        }
    };

    // Register Patient to Queue
    const handleRegister = async () => {

        if (!patient) return;

        const result = await Swal.fire({
            title: "Register Patient?",
            text: `Do you want to register ${patient.name} to the queue?`,
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, Register",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6b7280"
        });

        if (!result.isConfirmed) return;

        try {
            setIsRegistering(true);

            const response = await api.post(
                route("createQueue"),
                {
                    patient_id: patient.id
                }
            );

            console.log("Create Queue:", response.data);

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: "Patient successfully registered to queue.",
                confirmButtonColor: "#16a34a"
            });

            if (onSuccess) {
                await onSuccess();
            }

            setShowPopup(false);

        } catch (error) {
            console.error(
                "Register queue error:",
                error.response?.data || error.message
            );

            Swal.fire({
                icon: "error",
                title: "Registration Failed",
                text: error.response?.data?.message ||
                    "Unable to register patient to queue."
            });

        } finally {
            setIsRegistering(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 text-black">

            <div className="max-h-[90vh] w-[95vw] overflow-y-auto border border-black bg-white p-4 shadow-[4px_4px_0px_#000] sm:w-[80vw] sm:p-6 lg:w-[50vw]">

                {/* Header */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-black pb-4">

                    <h2 className="text-xl font-black text-black">
                        Register Patient to Queue
                    </h2>

                    <button
                        type="button"
                        onClick={() => setShowPopup(false)}
                        className="h-8 w-30 border border-black bg-[#f1f0f5] px-3 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={isRegistering}
                    >
                        Close
                    </button>

                </div>

                {/* Search Patient */}
                <div className="mb-2">

                    <label className="mb-2 block text-sm font-bold text-black">
                        IC / Passport Number / Student ID / Staff ID
                    </label>

                    <div className="flex items-center gap-2">

                        <input
                            type="text"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSearch();
                            }}
                            placeholder="Enter patient information..."
                            className="h-10 min-w-0 flex-1 border border-black bg-white px-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                        />

                        <button
                            type="button"
                            onClick={handleSearch}
                            disabled={isSearching}
                            className="h-10 w-25 border border-black bg-black px-3 text-xs font-bold text-white shadow-[2px_2px_0px_#000] transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSearching ? "Searching..." : "Search"}
                        </button>

                    </div>

                </div>

                {/* No Patient Found */}
                {searched && !patient && (
                    <div className="mt-4 flex justify-center border border-black bg-white p-5">
                        <h1 className="font-bold text-red-600">
                            No Patient Found
                        </h1>
                    </div>
                )}

                {/* Patient Details */}
                {patient && (
                    <div className="mt-4 border border-black bg-white p-4">

                        <h1 className="mb-3 border-b border-black pb-2 font-black text-black">
                            Patient Detail
                        </h1>

                        {/* Patient Information */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                            <div>
                                <p className="text-sm font-semibold text-gray-500">
                                    Name
                                </p>
                                <p className="break-words font-bold text-black">
                                    {patient.name || "-"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-500">
                                    IC / Passport Number
                                </p>
                                <p className="break-words font-bold text-black">
                                    {patient.ic_passport || "-"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-500">
                                    Student / Staff ID
                                </p>
                                <p className="break-words font-bold text-black">
                                    {patient.student_staff_id || "-"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-500">
                                    Phone Number
                                </p>
                                <p className="break-words font-bold text-black">
                                    {patient.phone_number || "-"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-500">
                                    Email
                                </p>
                                <p className="break-words font-bold text-black">
                                    {patient.email || "-"}
                                </p>
                            </div>

                        </div>

                        {/* Appointment Booking Status */}
                        <div className="mt-5 border-t border-black pt-4">

                            <h3 className="mb-3 font-black text-black">
                                Appointment Booking Status
                            </h3>

                            {patient.has_booking ? (

                                <div className="border border-black bg-green-50 p-3">

                                    <div className="mb-2 flex items-center gap-2">

                                        <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>

                                        <p className="font-bold text-green-700">
                                            Already Booked
                                        </p>

                                    </div>

                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

                                        <div>
                                            <p className="text-xs font-semibold text-gray-500">
                                                Appointment Date
                                            </p>
                                            <p className="text-sm font-bold text-black">
                                                {patient.booking?.appointment?.appointment_date || "-"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs font-semibold text-gray-500">
                                                Appointment Time
                                            </p>
                                            <p className="text-sm font-bold text-black">
                                                {patient.booking?.appointment?.time_slot || "-"}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="mt-5 flex justify-end">

                                        <button
                                            type="button"
                                            onClick={handleRegister}
                                            disabled={isRegistering}
                                            className="min-w-32 border border-black bg-[#c5f36a] px-5 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isRegistering ? "Registering..." : "Register"}
                                        </button>

                                    </div>

                                </div>

                            ) : (

                                <div className="border border-black bg-yellow-50 p-3">

                                    <div className="flex items-center gap-2">
                                        <p className="font-bold text-yellow-700">
                                            No Appointment Booking
                                        </p>
                                    </div>

                                    <p className="mt-1 text-sm text-gray-600">
                                        This patient does not have an upcoming appointment booking.
                                    </p>

                                </div>

                            )}

                        </div>

                    </div>
                )}

            </div>

        </div>
    );
};

export default RegisterQueueModal;
