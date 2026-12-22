
import React, { useEffect, useState } from "react";
import FiveSurfacee from "@/components/tooth/FiveSurfacee.jsx";
import FourSurfacee from "@/components/tooth/FourSurfacee.jsx";
import api from "@/lib/axios.js";
import Swal from "sweetalert2";
import { route } from "ziggy-js";

const UpdateToothRecordModal = ({
                                    setShowUpdateToothProcedure,
                                    currentToothFinding,
                                    conditions,
                                    treatment,
                                    surfaces,
                                    laodToothFinding,
                                    surfaceCondition
                                }) => {

    const [selectedCondition, setSelectedCondition] = useState({});
    const [selectedTreatment, setSelectedTreatment] = useState({});
    const [selectedSurfaces, setSelectedSurfaces] = useState([]);
    const [notes, setNotes] = useState("");
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {

        const result = await Swal.fire({
            icon: "warning",
            title: "Delete Finding?",
            text: "Are you sure you want to delete this tooth finding?",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel"
        });

        if (!result.isConfirmed) return;

        try {
            setLoading(true);

            await api.delete(
                route("deleteFinding", {
                    id: currentToothFinding.id
                })
            );

            await Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Tooth finding deleted successfully."
            });

            setShowUpdateToothProcedure(false);
            laodToothFinding();

        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Unable to delete finding."
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {

        if (!currentToothFinding) return;

        setSelectedCondition(
            conditions.find(
                item => Number(item.id) === Number(currentToothFinding.condition_id)
            ) || {}
        );

        setSelectedTreatment(
            treatment.find(
                item => Number(item.id) === Number(currentToothFinding.procedure_id)
            ) || {}
        );

        setNotes(currentToothFinding.finding_description || "");

        setSelectedSurfaces(
            (currentToothFinding.surfaces || []).map(item => ({
                surface_id: item.surface_id,
                surface_name: item.surface?.surface_name,
                surface_condition_id: item.surface_condition_id,
                surface_condition: item.surface_condition
            }))
        );

    }, [currentToothFinding, conditions, treatment]);

    const handleSurfaceSelect = (surfaceId, conditionId) => {

        setSelectedSurfaces(prev => {

            if (!conditionId) {
                return prev.filter(
                    item => Number(item.surface_id) !== Number(surfaceId)
                );
            }

            const selectedSurfaceCondition = surfaceCondition.find(
                item => Number(item.id) === Number(conditionId)
            );

            const selectedSurface = surfaces.find(
                item => Number(item.id) === Number(surfaceId)
            );

            const newData = {
                surface_id: Number(surfaceId),
                surface_name: selectedSurface?.surface_name,
                surface_condition_id: Number(conditionId),
                surface_condition: selectedSurfaceCondition
            };

            const exists = prev.some(
                item => Number(item.surface_id) === Number(surfaceId)
            );

            if (exists) {
                return prev.map(item =>
                    Number(item.surface_id) === Number(surfaceId)
                        ? newData
                        : item
                );
            }

            return [...prev, newData];
        });
    };

    const handleCloseModal = () => {
        setShowUpdateToothProcedure(false);
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!selectedCondition.id || !selectedTreatment.id) {
            Swal.fire({
                icon: "warning",
                title: "Warning",
                text: "Please select condition and treatment."
            });
            return;
        }

        try {
            setLoading(true);

            const jsonData = {
                condition_id: selectedCondition.id,
                procedure_id: selectedTreatment.id,
                finding_description: notes ?? "",
                selectedSurfaceIds: selectedSurfaces.map(item => ({
                    surface_id: item.surface_id,
                    surface_condition_id: item.surface_condition_id
                }))
            };

            const response = await api.put(
                route("updateFinding", {
                    id: currentToothFinding.id
                }),
                jsonData
            );

            handleCloseModal()

            console.log(response.data);

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: "Finding updated successfully!"
            });

            laodToothFinding();
            setShowUpdateToothProcedure(false);

        } catch (error) {
            console.log(error.response);

            Swal.fire({
                icon: "error",
                title: "Error",
                text: error.response?.data?.message ||
                    "Unable to update finding."
            });

        } finally {
            setLoading(false);
        }
    };

    if (!currentToothFinding) return null;

    const tooth = currentToothFinding.tooth;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 text-black">

            <div className="max-h-[90vh] w-[95vw] max-w-8xl overflow-y-auto border border-black bg-white p-5 shadow-[4px_4px_0px_#000] sm:p-8">

                {/* HEADER */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-black pb-4">

                    <h2 className="text-2xl font-black text-black sm:text-3xl">
                        Update Tooth Record
                    </h2>

                    <button
                        type="button"
                        onClick={handleCloseModal}
                        disabled={loading}
                        className="w-24 border border-black bg-[#f1f0f5] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:opacity-50"
                    >
                        Close
                    </button>

                </div>

                {/* TOOTH DETAIL & SURFACE CONDITION */}
                <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-2">

                    <h1 className="font-black text-black">
                        Tooth Detail
                    </h1>

                    <h1 className="font-black text-black">
                        Surface Condition
                    </h1>

                    {/* TOOTH INFORMATION */}
                    <div className="flex w-full flex-col gap-2 p-2">

                        <div className="overflow-x-auto border border-black bg-white">

                            <table className="w-full border-collapse text-sm">

                                <tbody>

                                <tr className="border-b border-black">
                                    <td className="w-2/5 bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Name
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth?.tooth_name}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Number
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth?.tooth_number}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Type
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth?.tooth_type}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Jaw
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth?.jaw}
                                    </td>
                                </tr>

                                <tr>
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Quadrant
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {tooth?.quadrant}
                                    </td>
                                </tr>

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* SURFACE DIAGRAM */}
                    <div className="flex min-h-60 flex-col items-center justify-center border-2 border-black bg-white p-5">

                        {tooth?.number_of_surface === 5 ? (
                            <FiveSurfacee
                                currentTooth={{
                                    ...tooth,
                                    selected_surfaces: selectedSurfaces
                                }}
                                onSelect={handleSurfaceSelect}
                                skala={"200"}
                                surfaceCondition={surfaceCondition}
                                selectedSurface={selectedSurfaces}
                            />
                        ) : (
                            <FourSurfacee
                                currentTooth={{
                                    ...tooth,
                                    selected_surfaces: selectedSurfaces
                                }}
                                onSelect={handleSurfaceSelect}
                                skala={"200"}
                                surfaceCondition={surfaceCondition}
                                selectedSurface={selectedSurfaces}
                            />
                        )}

                    </div>

                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit}>

                    <div className="flex flex-col gap-4">

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-1">

                            {/* TOOTH CONDITION */}
                            <div>

                                <label className="mb-2 block text-lg font-bold text-black">
                                    Tooth Condition
                                </label>

                                <select
                                    name="condition"
                                    className="w-full border border-black bg-white px-3 py-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                                    value={selectedCondition.id ?? ""}
                                    onChange={(e) => {
                                        const id = e.target.value;

                                        const selected = conditions.find(
                                            item => String(item.id) === id
                                        );

                                        setSelectedCondition(selected || {});
                                    }}
                                    required
                                >

                                    <option value="">
                                        Select Condition
                                    </option>

                                    {conditions.map((data) => (
                                        <option key={data.id} value={data.id}>
                                            {data.condition_code} - {data.condition_name}
                                        </option>
                                    ))}

                                </select>

                            </div>

                            {/* TREATMENT */}
                            <div>

                                <label className="mb-2 block text-lg font-bold text-black">
                                    Treatment
                                </label>

                                <select
                                    name="treatment"
                                    className="w-full border border-black bg-white px-3 py-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                                    value={selectedTreatment.id ?? ""}
                                    onChange={(e) => {
                                        const id = e.target.value;

                                        const selected = treatment.find(
                                            item => String(item.id) === id
                                        );

                                        setSelectedTreatment(selected || {});
                                    }}
                                    required
                                >

                                    <option value="">
                                        Select Treatment
                                    </option>

                                    {treatment.map((data) => (
                                        <option key={data.id} value={data.id}>
                                            {data.procedure_name}
                                        </option>
                                    ))}

                                </select>

                            </div>

                        </div>

                        {/* NOTES */}
                        <div>

                            <label className="mb-2 block text-lg font-bold text-black">
                                Notes
                            </label>

                            <textarea
                                name="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="h-36 w-full resize-none border-2 border-black bg-white p-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                            />

                        </div>

                    </div>

                    {/* FOOTER BUTTONS */}
                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-black pt-4">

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

                </form>

            </div>
        </div>
    );
};

export default UpdateToothRecordModal;
