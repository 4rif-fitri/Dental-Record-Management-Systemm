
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

    const isFiveSurface = Number(procedure.tooth?.number_of_surface) === 5;

    return (
        <div className="border border-gray-300 p-2">
            <div className="grid grid-cols-1 p-2">
                {/* Tooth Chart */}
                <div className="py-10 flex justify-center items-center">
                    {isFiveSurface ? (
                        <BoxFiveSurface currentTooth={procedure} skala="200" />
                    ) : (
                        <BoxFourSurfacee currentTooth={procedure} skala="200" />
                    )}
                </div>

                {/* Condition Information */}
                <div className="p-2">
                    {/* Tooth */}
                    <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                        <h1>Tooth:</h1>

                        <p className="font-semibold rounded">
                            {procedure.tooth?.tooth_number} -{" "}
                            {procedure.tooth?.tooth_name}
                        </p>
                    </div>

                    {/* Condition */}
                    <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                        <h1>Condition:</h1>

                        <p className="font-semibold rounded">
                            {procedure.condition?.condition_name || "-"}
                        </p>
                    </div>

                    {/* Notes */}
                    {procedure.finding_description && (
                        <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                            <h1>Notes:</h1>

                            <p className="font-semibold rounded">
                                {procedure.finding_description}
                            </p>
                        </div>
                    )}

                    <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                        <h1>Date:</h1>

                        <p className="font-semibold rounded">
                            {formatDate(procedure.created_at)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Dentist Action */}
            {currentRole === "dentist" && (
                <div className="grid grid-cols-2 gap-2 p-1">
                    <div />

                    <button
                        type="button"
                        className="btn btn-outline"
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
