
import React from "react";
import BoxFiveSurface from "../../tooth/box/BoxFiveSurfacee";
import BoxFourSurfacee from "../../tooth/box/BoxFourSurfacee";
import { usePage } from "@inertiajs/react";

const BoxConditionCondition = ({
                                   procedure,
                                   setShowUpdateToothCondition,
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
        setShowUpdateToothCondition(true);
    };

    // Detect Treatment record
    const isTreatment = procedure?.isTreatment === true;

    // Get condition from Condition or Treatment
    const condition = isTreatment
        ? procedure?.procedure?.condition
        : procedure?.condition;

    const isFiveSurface =
        Number(procedure?.tooth?.number_of_surface) === 5;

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

                {/* Condition Information */}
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

                    {/* Condition */}
                    <div className="mb-2 grid grid-cols-1 gap-1 border-b border-gray-200 py-2 sm:grid-cols-2">
                        <h1 className="text-sm font-semibold text-gray-500">
                            Condition:
                        </h1>

                        <div className="flex flex-wrap items-center gap-2">
                            <p className="break-words text-sm font-bold text-black">
                                {condition?.condition_name || "-"}
                            </p>

                            {isTreatment && (
                                <span className="border border-black bg-gray-200 px-2 py-1 text-[10px] font-bold">
                                    TREATMENT
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Procedure Name - Treatment only */}
                    {isTreatment && (
                        <div className="mb-2 grid grid-cols-1 gap-1 border-b border-gray-200 py-2 sm:grid-cols-2">
                            <h1 className="text-sm font-semibold text-gray-500">
                                Procedure:
                            </h1>

                            <p className="break-words text-sm font-bold text-black">
                                {procedure?.procedure?.procedure_name || "-"}
                            </p>
                        </div>
                    )}

                    {/* Notes */}
                    {procedure?.finding_description && (
                        <div className="mb-2 grid grid-cols-1 gap-1 border-b border-gray-200 py-2 sm:grid-cols-2">
                            <h1 className="text-sm font-semibold text-gray-500">
                                Notes:
                            </h1>

                            <p className="break-words text-sm font-bold text-black">
                                {procedure.finding_description}
                            </p>
                        </div>
                    )}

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

            {/* Dentist Action */}
            {currentRole === "dentist" && (
                <div className="grid grid-cols-2 gap-2 border-t border-black p-2">

                    <div />

                    <button
                        type="button"
                        className="border border-black bg-[#c5f36a] px-3 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                        onClick={handleViewDetail}
                    >
                        View Detail
                    </button>

                </div>
            )}

        </div>
    );
};

export default BoxConditionCondition;
