
import React from "react";
import BoxFiveSurface from "../../tooth/box/BoxFiveSurfacee";
import BoxFourSurfacee from "../../tooth/box/BoxFourSurfacee";
import { usePage } from "@inertiajs/react";

const BoxCondition = ({
                          procedure,
                          updateProcedureStatus,
                          setShowUpdateToothProcedure,
                          setCurrentToothFinding
                      }) => {

    const { auth } = usePage().props;
    const currentRole = auth?.user?.role;

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString("en-MY", {
            timeZone: "Asia/Kuala_Lumpur",
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const handleViewDetail = () => {
        setCurrentToothFinding(procedure);
        setShowUpdateToothProcedure(true);
    };

    const isFiveSurface =
        Number(procedure?.tooth?.number_of_surface) === 5;

    const actionButtonClass =
        "border border-black bg-[#c5f36a] px-3 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none";

    return (
        <div className="border border-black bg-white p-2 text-black shadow-[2px_2px_0px_#000]">

            <div className="grid grid-cols-1 p-2">

                {/* Tooth Chart */}
                <div className="flex items-center justify-center border-b border-black py-10">
                    {isFiveSurface ? (
                        <BoxFiveSurface
                            currentTooth={procedure}
                            skala="200"
                        />
                    ) : (
                        <BoxFourSurfacee
                            currentTooth={procedure}
                            skala="200"
                        />
                    )}
                </div>

                {/* Treatment Information */}
                <div className="p-2">

                    {/* Tooth */}
                    <div className="mb-2 grid grid-cols-1 gap-1 border-b border-gray-200 py-2 sm:grid-cols-2">
                        <h1 className="text-sm font-semibold text-gray-500">
                            Tooth:
                        </h1>

                        <p className="break-words text-sm font-bold text-black">
                            {procedure?.tooth?.tooth_number} -{" "}
                            {procedure?.tooth?.tooth_name}
                        </p>
                    </div>

                    {/* Treatment */}
                    <div className="mb-2 grid grid-cols-1 gap-1 border-b border-gray-200 py-2 sm:grid-cols-2">
                        <h1 className="text-sm font-semibold text-gray-500">
                            Treatment:
                        </h1>

                        <p className="break-words text-sm font-bold text-black">
                            {procedure?.procedure?.procedure_name || "-"}
                        </p>
                    </div>

                    {/* Status */}
                    <div className="mb-2 grid grid-cols-1 gap-1 border-b border-gray-200 py-2 sm:grid-cols-2">
                        <h1 className="text-sm font-semibold text-gray-500">
                            Status:
                        </h1>

                        <p className="text-sm font-bold text-black">
                            {procedure?.status || "-"}
                        </p>
                    </div>

                    {/* Date */}
                    <div className="mb-2 grid grid-cols-1 gap-1 py-2 sm:grid-cols-2">
                        <h1 className="text-sm font-semibold text-gray-500">
                            Date:
                        </h1>

                        <p className="text-sm font-bold text-black">
                            {formatDate(procedure?.created_at)}
                        </p>
                    </div>

                </div>
            </div>

            {/* Dentist Actions */}
            {currentRole === "dentist" && (
                <div className="space-y-2 border-t border-black p-2">

                    {/* View Detail */}
                    <div className="grid grid-cols-2 gap-2">
                        <div />

                        <button
                            type="button"
                            className={actionButtonClass}
                            onClick={handleViewDetail}
                        >
                            View Detail
                        </button>
                    </div>

                    {/* Planning -> In Progress */}
                    {procedure.status === "Planning" && (
                        <div className="grid grid-cols-2 gap-2">
                            <div />

                            <button
                                type="button"
                                className={actionButtonClass}
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "In Progress"
                                    )
                                }
                            >
                                In Progress
                            </button>
                        </div>
                    )}

                    {/* In Progress -> Planning / Completed */}
                    {procedure.status === "In Progress" && (
                        <div className="grid grid-cols-2 gap-2">

                            <button
                                type="button"
                                className="border border-black bg-[#f1f0f5] px-3 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "Planning"
                                    )
                                }
                            >
                                Planning
                            </button>

                            <button
                                type="button"
                                className={actionButtonClass}
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "Completed"
                                    )
                                }
                            >
                                Completed
                            </button>

                        </div>
                    )}

                    {/* Completed -> In Progress */}
                    {procedure.status === "Completed" && (
                        <div className="grid grid-cols-2 gap-2">

                            <button
                                type="button"
                                className="border border-black bg-[#f1f0f5] px-3 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "In Progress"
                                    )
                                }
                            >
                                In Progress
                            </button>

                            <div />

                        </div>
                    )}

                </div>
            )}

        </div>
    );
};

export default BoxCondition;
