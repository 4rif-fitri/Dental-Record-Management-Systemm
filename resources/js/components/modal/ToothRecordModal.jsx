
import React, { useState } from "react";
import FiveSurfacee from "@/components/tooth/FiveSurfacee.jsx";
import FourSurfacee from "@/components/tooth/FourSurfacee.jsx";
import api from "@/lib/axios";
import Swal from "sweetalert2";
import PageTitle from "@/components/atom/PageTitle.jsx";

const ToothRecordModal = ({
                              laodToothFinding,
                              patientDetails,
                              setShowToothProcedure,
                              currentTooth,
                              setCurrentTooth,
                              conditions,
                              treatment,
                              surfaces,
                              surfaceCondition
                          }) => {

    const [selectedSurface, setSelectedSurface] = useState([]);
    const [selectedCondition, setSelectedCondition] = useState({});
    const [selectedTreatment, setSelectedTreatment] = useState({});
    const [notes, setNotes] = useState("");

    const selectedSurfaceIds = (currentTooth?.selected_surfaces ?? []).map(name => {
        return surfaces.find(
            surface => surface.surface_name === name
        )?.id;
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        const jsonData = {
            patient_id: patientDetails.id,
            procedure_id: selectedTreatment.id,
            condition_id: selectedCondition.id,
            tooth_id: currentTooth.id,
            status: "Planning",
            selectedSurfaceIds: selectedSurface,
            finding_description: notes,
            type: "Treatment"
        };

        try {
            await api.post("/toothFinding/store", jsonData);

            await Swal.fire({
                icon: "success",
                title: "Success",
                text: "Finding saved successfully!",
                confirmButtonColor: "#16a34a"
            });

            laodToothFinding();
            handleCloseModal();

        } catch (error) {
            console.log(error.response);

            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Unable to connect to server.",
                confirmButtonColor: "#d33"
            });
        }
    };

    const handleCloseModal = () => {
        setCurrentTooth("");
        setShowToothProcedure(false);
    };

    const handleSurfaceSelect = (surface_id, condition_id) => {
        setSelectedSurface(prevState => {

            if (condition_id === "") {
                return prevState.filter(
                    item => item.surface_id !== Number(surface_id)
                );
            }

            const existing = prevState.find(
                item => item.surface_id === Number(surface_id)
            );

            if (existing) {
                return prevState.map(item =>
                    item.surface_id === Number(surface_id)
                        ? {
                            ...item,
                            surface_condition_id: Number(condition_id)
                        }
                        : item
                );
            }

            return [
                ...prevState,
                {
                    surface_id: Number(surface_id),
                    surface_condition_id: Number(condition_id)
                }
            ];
        });
    };

    if (!currentTooth) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 text-black">

            <div className="max-h-[90vh] w-[95vw] max-w-8xl overflow-y-auto border border-black bg-white p-4 shadow-[4px_4px_0px_#000] sm:p-8 lg:w-[50vw]">

                {/* Header */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-black pb-4">

                    <PageTitle title={"Tooth Record"} />

                    <button
                        type="button"
                        onClick={handleCloseModal}
                        className="w-24 border border-black bg-black px-4 py-2 text-sm font-bold text-white shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        Close
                    </button>

                </div>

                {/* Tooth Detail and Surface Condition */}
                <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">

                    <div>
                        <h1 className="mb-3 border-b border-black pb-2 font-black">
                            Tooth Detail
                        </h1>

                        <div className="w-full p-2">

                            <div className="overflow-x-auto border border-black bg-white">

                                <table className="w-full border-collapse text-sm">
                                    <tbody>

                                    <tr className="border-b border-black">
                                        <td className="w-[35%] bg-[#f1f0f5] px-3 py-3 font-semibold">
                                            Tooth Name
                                        </td>
                                        <td className="px-3 py-3 font-bold">
                                            {currentTooth.tooth_name}
                                        </td>
                                    </tr>

                                    <tr className="border-b border-black">
                                        <td className="bg-[#f1f0f5] px-3 py-3 font-semibold">
                                            Tooth Number
                                        </td>
                                        <td className="px-3 py-3 font-bold">
                                            {currentTooth.tooth_number}
                                        </td>
                                    </tr>

                                    <tr className="border-b border-black">
                                        <td className="bg-[#f1f0f5] px-3 py-3 font-semibold">
                                            Tooth Type
                                        </td>
                                        <td className="px-3 py-3 font-bold">
                                            {currentTooth.tooth_type}
                                        </td>
                                    </tr>

                                    <tr className="border-b border-black">
                                        <td className="bg-[#f1f0f5] px-3 py-3 font-semibold">
                                            Tooth Jaw
                                        </td>
                                        <td className="px-3 py-3 font-bold">
                                            {currentTooth.jaw}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td className="bg-[#f1f0f5] px-3 py-3 font-semibold">
                                            Tooth Quadrant
                                        </td>
                                        <td className="px-3 py-3 font-bold">
                                            {currentTooth.quadrant}
                                        </td>
                                    </tr>

                                    </tbody>
                                </table>

                            </div>
                        </div>
                    </div>

                    <div>
                        <h1 className="mb-3 border-b border-black pb-2 font-black">
                            Surface Condition
                        </h1>

                        <div className="flex min-h-60 flex-col items-center justify-center border border-black p-5">

                            {currentTooth.number_of_surface === 5 ? (
                                <FiveSurfacee
                                    currentTooth={currentTooth}
                                    onSelect={handleSurfaceSelect}
                                    skala={"200"}
                                    surfaceCondition={surfaceCondition}
                                    selectedSurface={selectedSurface}
                                />
                            ) : (
                                <FourSurfacee
                                    currentTooth={currentTooth}
                                    onSelect={handleSurfaceSelect}
                                    skala={"200"}
                                    surfaceCondition={surfaceCondition}
                                    selectedSurface={selectedSurface}
                                />
                            )}

                        </div>
                    </div>

                </div>

                {/* Treatment Form */}
                <form onSubmit={handleSubmit}>

                    <div className="flex flex-col gap-4">

                        <div className="grid grid-cols-1 gap-4">

                            <div>
                                <label className="mb-2 block text-xl font-bold text-black">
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

                        <div>
                            <label className="mb-2 block text-xl font-bold text-black">
                                Notes
                            </label>

                            <textarea
                                name="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Enter treatment notes..."
                                className="h-36 w-full resize-none border border-black bg-white p-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                            />
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="mt-4 w-full border border-black bg-[#c5f36a] px-5 py-3 text-sm font-black text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        Save
                    </button>

                </form>

            </div>
        </div>
    );
};

export default ToothRecordModal;
