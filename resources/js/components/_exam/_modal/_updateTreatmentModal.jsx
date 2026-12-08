
import React, { useEffect, useState } from "react";

import FiveSurfacee from "@/components/tooth/FiveSurfacee.jsx";
import FourSurfacee from "@/components/tooth/FourSurfacee.jsx";

import api from "@/lib/axios.js";
import Swal from "sweetalert2";
import { route } from "ziggy-js";

const _updateTreatmentModal = ({
                                   setShowUpdateToothProcedure ,
                                   currentToothFinding,
                                   conditions = [],
                                   treatment = [],
                                   surfaces = [],
                                   laodToothFinding,
                               }) => {

    const [selectedTreatment, setSelectedTreatment] = useState({});
    const [selectedSurfaces, setSelectedSurfaces] = useState([]);
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);

    // Initialize existing treatment data
    useEffect(() => {
        if (!currentToothFinding) return;

        // Existing treatment
        const existingTreatment = treatment.find(
            (item) =>
                Number(item.id) ===
                Number(currentToothFinding.procedure_id)
        );

        setSelectedTreatment(existingTreatment || {});

        // Existing notes
        setNotes(
            currentToothFinding.finding_description || ""
        );

        // Existing surfaces from database
        const existingSurfaces = (
            currentToothFinding.surfaces || []
        ).map((item) => ({
            surface_id: Number(
                item.surface_id ?? item.surface?.id
            ),
            surface_name:
                item.surface?.surface_name ||
                item.surface_name ||
                "",
        }));

        setSelectedSurfaces(existingSurfaces);

    }, [currentToothFinding, treatment]);

    // Toggle surface selection
    const handleSurfaceSelect = (surfaceId) => {

        setSelectedSurfaces((prev) => {

            const exists = prev.some(
                (item) =>
                    Number(item.surface_id) ===
                    Number(surfaceId)
            );

            // Remove selected surface
            if (exists) {
                return prev.filter(
                    (item) =>
                        Number(item.surface_id) !==
                        Number(surfaceId)
                );
            }

            // Find surface name
            const surface = surfaces.find(
                (item) =>
                    Number(item.id) === Number(surfaceId)
            );

            // Add new surface
            return [
                ...prev,
                {
                    surface_id: Number(surfaceId),
                    surface_name:
                        surface?.surface_name ||
                        `Surface ${surfaceId}`,
                },
            ];
        });
    };

    // Close modal
    const handleCloseModal = () => {
        setShowUpdateToothProcedure(false);
    };

    // Delete treatment finding
    const handleDelete = async () => {

        handleCloseModal()

        const result = await Swal.fire({
            icon: "warning",
            title: "Delete Treatment?",
            text: "Are you sure you want to delete this treatment record?",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",
        });

        if (!result.isConfirmed) return;

        try {
            setLoading(true);

            await api.delete(
                route("deleteFinding", {
                    id: currentToothFinding.id,
                })
            );

            await Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Treatment deleted successfully.",
            });

            await laodToothFinding?.();

            handleCloseModal();

        } catch (error) {

            console.error(
                "Delete treatment error:",
                error.response?.data || error
            );

            Swal.fire({
                icon: "error",
                title: "Error",
                text:
                    error.response?.data?.message ||
                    "Unable to delete treatment.",
            });

        } finally {
            setLoading(false);
        }
    };

    // Update treatment
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!selectedTreatment.id) {
            Swal.fire({
                icon: "warning",
                title: "Warning",
                text: "Please select treatment.",
            });

            return;
        }

        if (selectedSurfaces.length === 0) {

            handleCloseModal()

            Swal.fire({
                icon: "warning",
                title: "Warning",
                text: "Please select at least one tooth surface.",
            });

            return;
        }

        try {
            setLoading(true);

            const jsonData = {
                procedure_id: selectedTreatment.id,

                finding_description: notes || "",

                selectedSurfaceIds: selectedSurfaces.map(
                    (item) => ({
                        surface_id: Number(item.surface_id),
                    })
                ),
            };

            console.log("Update payload:", jsonData);

            const response = await api.put(
                route("updateFinding", {
                    id: currentToothFinding.id,
                }),
                jsonData
            );

            handleCloseModal()

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: "Treatment updated successfully!",
            });

            await laodToothFinding?.();

            handleCloseModal();

        } catch (error) {

            console.error(
                "Update treatment error:",
                error.response?.data || error
            );

            Swal.fire({
                icon: "error",
                title: "Error",
                text:
                    error.response?.data?.message ||
                    "Unable to update treatment.",
            });

        } finally {
            setLoading(false);
        }
    };

    if (!currentToothFinding) return null;

    const tooth = currentToothFinding.tooth;

    if (!tooth) return null;

    // Pass saved surfaces together with tooth information
    const chartTooth = {
        ...tooth,
        surfaces: currentToothFinding.surfaces || [],
    };

    const isFiveSurface =
        Number(tooth.number_of_surface) === 5;

    return (

        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-3 text-black">

            <div className="w-[95vw] lg:w-[50vw] max-w-8xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-10 shadow-xl">

                {/* Header */}
                <div className="mb-4 flex flex-wrap justify-between items-center">

                    <h2 className="font-bold text-3xl">
                        Update Treatment
                    </h2>

                    <button
                        type="button"
                        onClick={handleCloseModal}
                        className="btn bg-black text-white w-24"
                    >
                        Close
                    </button>

                </div>

                {/* Tooth Information */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">

                    {/* Tooth Detail */}
                    <div>

                        <h2 className="font-semibold text-lg mb-3">
                            Tooth Detail
                        </h2>

                        <div className="overflow-x-auto rounded-lg border border-gray-200">

                            <table className="table">

                                <tbody>

                                <tr>
                                    <td>Tooth Name</td>
                                    <td>{tooth.tooth_name}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Number</td>
                                    <td>{tooth.tooth_number}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Type</td>
                                    <td>{tooth.tooth_type}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Jaw</td>
                                    <td>{tooth.jaw}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Quadrant</td>
                                    <td>{tooth.quadrant}</td>
                                </tr>

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* Surface Selection */}
                    <div>

                        <h2 className="font-semibold text-lg mb-3">
                            Select Tooth Surface
                        </h2>

                        <div className="border-2 border-gray-300 rounded-lg flex flex-col justify-center items-center p-5 min-h-60">

                            {isFiveSurface ? (

                                <FiveSurfacee
                                    currentTooth={chartTooth}
                                    onSelect={handleSurfaceSelect}
                                    skala="200"
                                    selectedSurface={selectedSurfaces}
                                />

                            ) : (

                                <FourSurfacee
                                    currentTooth={chartTooth}
                                    surfaceCondition={conditions}
                                    selectedSurface={selectedSurfaces}
                                    onSelect={handleSurfaceSelect}
                                    skala="200"
                                />

                            )}

                        </div>

                        {/* Selected Surface List */}
                        <div className="mt-3">

                            <p className="font-medium mb-2">
                                Selected Surface:
                            </p>

                            {selectedSurfaces.length > 0 ? (

                                <div className="flex flex-wrap gap-2">

                                    {selectedSurfaces.map((item) => (

                                        <span
                                            key={item.surface_id}
                                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                                        >
                                            {item.surface_name ||
                                                `Surface ${item.surface_id}`}
                                        </span>

                                    ))}

                                </div>

                            ) : (

                                <p className="text-gray-400 text-sm">
                                    No surface selected
                                </p>

                            )}

                        </div>

                    </div>

                </div>

                {/* Treatment Form */}
                <form onSubmit={handleSubmit}>

                    <div className="flex flex-col gap-4">

                        {/* Treatment */}
                        <div>

                            <label className="text-lg font-medium">
                                Treatment
                            </label>

                            <select
                                name="treatment"
                                className="w-full select select-bordered"
                                value={selectedTreatment.id ?? ""}
                                onChange={(e) => {

                                    const id = e.target.value;

                                    const selected = treatment.find(
                                        (item) =>
                                            String(item.id) === id
                                    );

                                    setSelectedTreatment(
                                        selected || {}
                                    );
                                }}
                                required
                            >

                                <option value="">
                                    Select Treatment
                                </option>

                                {treatment.map((data) => (

                                    <option
                                        key={data.id}
                                        value={data.id}
                                    >
                                        {data.procedure_name}
                                    </option>

                                ))}

                            </select>

                        </div>

                        {/* Notes */}
                        <div>

                            <label className="text-lg font-medium">
                                Notes
                            </label>

                            <textarea
                                name="notes"
                                value={notes}
                                onChange={(e) =>
                                    setNotes(e.target.value)
                                }
                                placeholder="Enter treatment notes..."
                                className="w-full h-36 border-2 border-gray-300 rounded-lg p-3 outline-none focus:border-blue-500 resize-none"
                            />

                        </div>

                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 mt-5">

                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleDelete}
                            className="btn btn-error"
                        >
                            Delete
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary"
                        >
                            {loading ? "Updating..." : "Update"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default _updateTreatmentModal;
