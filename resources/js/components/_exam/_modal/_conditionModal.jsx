
import React, { useState } from "react";
import FiveSurfacee from "@/components/tooth/FiveSurfacee.jsx";
import FourSurfacee from "@/components/tooth/FourSurfacee.jsx";
import api from "@/lib/axios";
import Swal from "sweetalert2";
import PageTitle from "@/components/atom/PageTitle.jsx";

const _conditionModal = ({
                             laodToothFinding,
                             patientDetails,
                             setShowToothCondition,
                             currentTooth,
                             setCurrentTooth,
                             conditions,
                             surfaces,
                         }) => {

    const [selectedSurface, setSelectedSurface] = useState([]);
    const [selectedCondition, setSelectedCondition] = useState({});
    const [notes, setNotes] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Toggle surface selection
    const handleSurfaceSelect = (surfaceId) => {

        setSelectedSurface((prev) => {

            const exists = prev.some(
                item => Number(item.surface_id) === Number(surfaceId)
            );

            if (exists) {
                return prev.filter(
                    item => Number(item.surface_id) !== Number(surfaceId)
                );
            }

            return [
                ...prev,
                {
                    surface_id: Number(surfaceId),
                },
            ];
        });
    };

    // Get surface name
    const getSurfaceName = (surfaceId) => {

        const surface = surfaces.find(
            item => Number(item.id) === Number(surfaceId)
        );

        return surface?.surface_name ?? `Surface ${surfaceId}`;
    };

    // Close modal
    const handleCloseModal = () => {
        setCurrentTooth(null);
        setShowToothCondition(false);
    };

    // Save condition
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!selectedCondition.id) {
            Swal.fire(
                "Warning",
                "Please select condition.",
                "warning"
            );
            return;
        }

        if (selectedSurface.length === 0) {
            Swal.fire(
                "Warning",
                "Please select at least one tooth surface.",
                "warning"
            );
            return;
        }

        const jsonData = {
            patient_id: patientDetails.id,
            condition_id: selectedCondition.id,
            tooth_id: currentTooth.id,

            selectedSurfaceIds: selectedSurface.map(item => ({
                surface_id: Number(item.surface_id),
            })),

            finding_description: notes,
            type: "Condition",
        };

        try {

            setIsSubmitting(true);

            await api.post("/toothFinding/store", jsonData);

            handleCloseModal();

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: "Condition saved successfully!",
            });

            await laodToothFinding();

        } catch (error) {

            console.error(
                "Save condition error:",
                error.response?.data || error
            );

            Swal.fire({
                icon: "error",
                title: "Error",
                text:
                    error.response?.data?.message ||
                    "Unable to save condition.",
            });

        } finally {
            setIsSubmitting(false);
        }
    };

    if (!currentTooth) return null;

    const isFiveSurface =
        Number(currentTooth.number_of_surface) === 5;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-3 text-black">

            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-black bg-white p-5 shadow-[4px_4px_0px_#000] sm:w-[90vw] sm:p-8 lg:w-[70vw] xl:w-[60vw]">

                {/* HEADER */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-black pb-4">

                    <PageTitle title="Tooth Condition" />

                    <button
                        type="button"
                        onClick={handleCloseModal}
                        className="w-24 border border-black bg-[#f1f0f5] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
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
                                        {currentTooth.tooth_name}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Number
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {currentTooth.tooth_number}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Type
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {currentTooth.tooth_type}
                                    </td>
                                </tr>

                                <tr className="border-b border-black">
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Jaw
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {currentTooth.jaw}
                                    </td>
                                </tr>

                                <tr>
                                    <td className="bg-[#f1f0f5] px-3 py-3 font-bold">
                                        Tooth Quadrant
                                    </td>
                                    <td className="px-3 py-3 font-medium">
                                        {currentTooth.quadrant}
                                    </td>
                                </tr>

                                </tbody>

                            </table>

                        </div>

                    </div>

                    {/* SURFACE SELECTION */}
                    <div>

                        <h2 className="mb-3 text-lg font-black text-black">
                            Select Tooth Surface
                        </h2>

                        <div className="flex min-h-60 flex-col items-center justify-center border-2 border-black bg-white p-5">

                            {isFiveSurface ? (

                                <FiveSurfacee
                                    currentTooth={currentTooth}
                                    onSelect={handleSurfaceSelect}
                                    skala="200"
                                    selectedSurface={selectedSurface}
                                />

                            ) : (

                                <FourSurfacee
                                    currentTooth={currentTooth}
                                    onSelect={handleSurfaceSelect}
                                    skala="200"
                                    selectedSurface={selectedSurface}
                                />

                            )}

                        </div>

                        {/* SELECTED SURFACE */}
                        <div className="mt-3">

                            <p className="mb-2 font-bold text-black">
                                Selected Surface:
                            </p>

                            {selectedSurface.length > 0 ? (

                                <div className="flex flex-wrap gap-2">

                                    {selectedSurface.map((item) => (

                                        <span
                                            key={item.surface_id}
                                            className="border border-black bg-[#c5f36a] px-3 py-1 text-sm font-bold text-black"
                                        >
                                            {getSurfaceName(item.surface_id)}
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

                                    <option
                                        key={data.id}
                                        value={data.id}
                                    >
                                        {data.condition_name}
                                    </option>

                                ))}

                            </select>

                        </div>

                        {/* NOTES */}
                        <div>

                            <label className="mb-2 block text-lg font-bold text-black">
                                Description
                            </label>

                            <textarea
                                name="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Enter condition notes..."
                                className="h-36 w-full resize-none border-2 border-black bg-white p-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                            />

                        </div>

                    </div>

                    {/* SUBMIT */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-5 w-full border border-black bg-[#c5f36a] px-4 py-3 text-sm font-black text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting ? "Saving..." : "Save Condition"}
                    </button>

                </form>

            </div>

        </div>
    );
};

export default _conditionModal;
