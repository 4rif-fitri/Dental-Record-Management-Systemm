
import React, { useEffect, useState } from "react";

import FiveSurfacee from "@/components/tooth/FiveSurfacee.jsx";
import FourSurfacee from "@/components/tooth/FourSurfacee.jsx";

import api from "@/lib/axios.js";
import Swal from "sweetalert2";
import { route } from "ziggy-js";

const _updateConditionModal = ({
                                   setShowUpdateToothCondition,
                                   currentToothFinding,
                                   conditions = [],
                                   surfaces = [],
                                   laodToothFinding,
                               }) => {

    const [selectedCondition, setSelectedCondition] = useState({});
    const [selectedSurfaces, setSelectedSurfaces] = useState([]);
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);

    // Detect Treatment
    const isTreatment = currentToothFinding?.type === "Treatment";

    // Get condition from correct relationship
    const condition = isTreatment
        ? currentToothFinding?.procedure?.condition
        : currentToothFinding?.condition;

    // Initialize existing data
    useEffect(() => {

        if (!currentToothFinding) return;

        const existingCondition = isTreatment
            ? condition
            : conditions.find(
                (item) =>
                    Number(item.id) ===
                    Number(currentToothFinding.condition_id)
            );

        setSelectedCondition(existingCondition || {});

        setNotes(
            currentToothFinding.finding_description || ""
        );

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

    }, [currentToothFinding, conditions]);

    // Toggle surface selection
    const handleSurfaceSelect = (surfaceId) => {

        // Treatment cannot change surfaces
        if (isTreatment) return;

        setSelectedSurfaces((prev) => {

            const exists = prev.some(
                (item) =>
                    Number(item.surface_id) ===
                    Number(surfaceId)
            );

            if (exists) {
                return prev.filter(
                    (item) =>
                        Number(item.surface_id) !==
                        Number(surfaceId)
                );
            }

            const surface = surfaces.find(
                (item) =>
                    Number(item.id) === Number(surfaceId)
            );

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
        setShowUpdateToothCondition(false);
    };

    // Delete condition finding
    const handleDelete = async () => {

        // Prevent deleting Treatment
        if (isTreatment) return;

        const result = await Swal.fire({
            icon: "warning",
            title: "Delete Condition?",
            text: "Are you sure you want to delete this condition record?",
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

            handleCloseModal();

            await laodToothFinding?.();

            await Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Condition deleted successfully.",
            });

        } catch (error) {

            console.error(
                "Delete condition error:",
                error.response?.data || error
            );

            Swal.fire({
                icon: "error",
                title: "Error",
                text:
                    error.response?.data?.message ||
                    "Unable to delete condition.",
            });

        } finally {
            setLoading(false);
        }
    };

    // Update condition
    const handleSubmit = async (e) => {

        e.preventDefault();

        // Prevent updating Treatment
        if (isTreatment) return;

        if (!selectedCondition.id) {
            Swal.fire({
                icon: "warning",
                title: "Warning",
                text: "Please select condition.",
            });

            return;
        }

        if (selectedSurfaces.length === 0) {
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
                condition_id: selectedCondition.id,

                finding_description: notes || "",

                selectedSurfaceIds: selectedSurfaces.map(
                    (item) => ({
                        surface_id: Number(item.surface_id),
                    })
                ),
            };

            await api.put(
                route("updateFinding", {
                    id: currentToothFinding.id,
                }),
                jsonData
            );

            handleCloseModal();

            await laodToothFinding?.();

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: "Condition updated successfully!",
            });

        } catch (error) {

            console.error(
                "Update condition error:",
                error.response?.data || error
            );

            Swal.fire({
                icon: "error",
                title: "Error",
                text:
                    error.response?.data?.message ||
                    "Unable to update condition.",
            });

        } finally {
            setLoading(false);
        }
    };

    if (!currentToothFinding) return null;

    const tooth = currentToothFinding.tooth;

    if (!tooth) return null;

    const chartTooth = {
        ...tooth,
        surfaces: currentToothFinding.surfaces || [],
    };

    const isFiveSurface =
        Number(tooth.number_of_surface) === 5;

    return (

        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-3 text-black">

            <div className="max-h-[90vh] w-full overflow-y-auto border border-black bg-white p-5 shadow-[4px_4px_0px_#000] sm:w-[90vw] sm:p-8 lg:w-[70vw] xl:w-[60vw]">

                {/* HEADER */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-black pb-4">

                    <div>
                        <h2 className="text-2xl font-black text-black sm:text-3xl">
                            {isTreatment ? "Treatment Detail" : "Update Condition"}
                        </h2>

                        {isTreatment && (
                            <span className="mt-2 inline-block border border-black bg-gray-200 px-3 py-1 text-xs font-bold">
                                READ ONLY - TREATMENT
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleCloseModal}
                        disabled={loading}
                        className="w-24 border border-black bg-[#f1f0f5] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Close
                    </button>

                </div>

                {/* TOOTH INFORMATION */}
                <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">

                    {/* TOOTH DETAIL */}
                    <div>

                        <h2 className="mb-3 text-lg font-black text-black">
                            Tooth Detail
                        </h2>

                        <div className="overflow-x-auto border border-black bg-white">

                            <table className="w-full border-collapse text-sm">

                                <tbody>

                                <tr className="border-b border-black">
                                    <td className="w-2/5 bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Name
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth.tooth_name}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Number
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth.tooth_number}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Type
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth.tooth_type}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Jaw
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth.jaw}
                                    </td>
                                </tr>

                                <tr>
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Quadrant
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth.quadrant}
                                    </td>
                                </tr>

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* SURFACE SELECTION */}
                    <div>

                        <h2 className="mb-3 text-lg font-black text-black">
                            Tooth Surface
                        </h2>

                        <div className="flex min-h-60 flex-col items-center justify-center border-2 border-black bg-white p-5">

                            {isFiveSurface ? (

                                <FiveSurfacee
                                    currentTooth={chartTooth}
                                    onSelect={isTreatment ? undefined : handleSurfaceSelect}
                                    skala="200"
                                    selectedSurface={selectedSurfaces}
                                />

                            ) : (

                                <FourSurfacee
                                    currentTooth={chartTooth}
                                    selectedSurface={selectedSurfaces}
                                    onSelect={isTreatment ? undefined : handleSurfaceSelect}
                                    skala="200"
                                />

                            )}

                        </div>

                        {/* SELECTED SURFACE */}
                        <div className="mt-3">

                            <p className="mb-2 font-bold text-black">
                                Selected Surface:
                            </p>

                            {selectedSurfaces.length > 0 ? (

                                <div className="flex flex-wrap gap-2">

                                    {selectedSurfaces.map((item) => (

                                        <span
                                            key={item.surface_id}
                                            className="border border-black bg-[#c5f36a] px-3 py-1 text-sm font-bold text-black"
                                        >
                                            {item.surface_name ||
                                                `Surface ${item.surface_id}`}
                                        </span>

                                    ))}

                                </div>

                            ) : (

                                <p className="text-sm text-gray-500">
                                    No surface selected
                                </p>

                            )}

                        </div>

                    </div>

                </div>

                {/* CONDITION FORM */}
                <form onSubmit={handleSubmit}>

                    <div className="flex flex-col gap-4">

                        {/* CONDITION */}
                        <div>

                            <label className="mb-2 block text-lg font-bold text-black">
                                Condition
                            </label>

                            {isTreatment ? (

                                <div className="w-full border border-black bg-gray-100 px-3 py-3 text-sm font-bold text-black">
                                    {condition?.condition_name || "-"}
                                </div>

                            ) : (

                                <select
                                    name="condition"
                                    className="w-full border border-black bg-white px-3 py-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                                    value={selectedCondition.id ?? ""}
                                    onChange={(e) => {

                                        const id = e.target.value;

                                        const selected = conditions.find(
                                            (item) =>
                                                String(item.id) === id
                                        );

                                        setSelectedCondition(
                                            selected || {}
                                        );
                                    }}
                                    required
                                >

                                    <option value="">
                                        Select Condition
                                    </option>

                                    {conditions.map((data) => (

                                        <option
                                            key={data.id}
                                            value={data.id}
                                        >
                                            {data.condition_name}
                                        </option>

                                    ))}

                                </select>

                            )}

                        </div>

                        {/* PROCEDURE - TREATMENT ONLY */}
                        {isTreatment && (
                            <div>
                                <label className="mb-2 block text-lg font-bold text-black">
                                    Procedure
                                </label>

                                <div className="w-full border border-black bg-gray-100 px-3 py-3 text-sm font-bold text-black">
                                    {currentToothFinding.procedure?.procedure_name || "-"}
                                </div>
                            </div>
                        )}

                        {/* DESCRIPTION */}
                        <div>

                            <label className="mb-2 block text-lg font-bold text-black">
                                Description
                            </label>

                            <textarea
                                name="notes"
                                value={notes}
                                readOnly={isTreatment}
                                onChange={(e) =>
                                    setNotes(e.target.value)
                                }
                                placeholder="Enter condition notes..."
                                className={`h-36 w-full resize-none border-2 border-black p-3 text-sm text-black outline-none ${
                                    isTreatment
                                        ? "cursor-not-allowed bg-gray-100"
                                        : "bg-white focus:bg-[#f1f0f5]"
                                }`}
                            />

                        </div>

                    </div>

                    {/* ACTION BUTTONS */}
                    {!isTreatment && (
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                            <button
                                type="button"
                                disabled={loading}
                                onClick={handleDelete}
                                className="border border-black bg-red-500 px-4 py-3 text-sm font-black text-white shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? "Processing..." : "Delete"}
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="border border-black bg-[#c5f36a] px-4 py-3 text-sm font-black text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? "Updating..." : "Update"}
                            </button>

                        </div>
                    )}

                </form>

            </div>

        </div>
    );
};

export default _updateConditionModal;
