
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
                (item) =>
                    Number(item.surface_id) === Number(surfaceId)
            );

            if (exists) {
                return prev.filter(
                    (item) =>
                        Number(item.surface_id) !== Number(surfaceId)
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
            (item) => Number(item.id) === Number(surfaceId)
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

            selectedSurfaceIds: selectedSurface.map((item) => ({
                surface_id: Number(item.surface_id),
            })),

            finding_description: notes,

            type: "Condition",

        };

        try {

            setIsSubmitting(true);

            await api.post("/toothFinding/store", jsonData);

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: "Condition saved successfully!",
            });

            await laodToothFinding();

            handleCloseModal();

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

            <div className="w-[95vw] lg:w-[60vw] max-w-8xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-10 shadow-xl">

                {/* Header */}
                <div className="mb-6 flex flex-wrap justify-between items-center">

                    <PageTitle title="Tooth Condition" />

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
                                    <td>{currentTooth.tooth_name}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Number</td>
                                    <td>{currentTooth.tooth_number}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Type</td>
                                    <td>{currentTooth.tooth_type}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Jaw</td>
                                    <td>{currentTooth.jaw}</td>
                                </tr>

                                <tr>
                                    <td>Tooth Quadrant</td>
                                    <td>{currentTooth.quadrant}</td>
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

                        {/* Selected Surface */}
                        <div className="mt-3">

                            <p className="font-medium mb-2">
                                Selected Surface:
                            </p>

                            {selectedSurface.length > 0 ? (

                                <div className="flex flex-wrap gap-2">

                                    {selectedSurface.map((item) => (

                                        <span
                                            key={item.surface_id}
                                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                                        >
                                            {getSurfaceName(item.surface_id)}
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

                {/* Condition Form */}
                <form onSubmit={handleSubmit}>

                    <div className="flex flex-col gap-4">

                        {/* Condition */}
                        <div>

                            <label className="text-lg font-medium">
                                Condition
                            </label>

                            <select
                                name="condition"
                                className="w-full select select-bordered"
                                value={selectedCondition.id ?? ""}
                                onChange={(e) => {

                                    const id = e.target.value;

                                    const selected = conditions.find(
                                        (item) => String(item.id) === id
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

                        {/* Notes */}
                        <div>

                            <label className="text-lg font-medium">
                                Description
                            </label>

                            <textarea
                                name="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Enter condition notes..."
                                className="w-full h-36 border-2 border-gray-300 rounded-lg p-3 outline-none focus:border-blue-500 resize-none"
                            />

                        </div>

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-primary w-full mt-5"
                    >
                        {isSubmitting ? "Saving..." : "Save Condition"}
                    </button>

                </form>

            </div>

        </div>
    );
};

export default _conditionModal;
