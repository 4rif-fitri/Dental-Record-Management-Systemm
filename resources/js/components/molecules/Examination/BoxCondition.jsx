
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

const formatDate = (date) => {
    return new Date(date).toLocaleString("en-MY", {
        timeZone: "Asia/Kuala_Lumpur",
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

    const currentRole = auth?.user?.role;

    const handleViewDetail = () => {

        setCurrentToothFinding(procedure);

        setShowUpdateToothProcedure(true);

    };

    const isFiveSurface =
        Number(procedure.tooth?.number_of_surface) === 5;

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

                {/* Treatment Information */}
                <div className="p-2">
                    <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                        <h1>Tooth:</h1>

                        <p className="font-semibold rounded">
                            {procedure.tooth?.tooth_number} -{" "}
                            {procedure.tooth?.tooth_name}
                        </p>
                    </div>

                    <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                        <h1>Treatment:</h1>

                        <p className="font-semibold rounded">
                            {procedure.procedure?.procedure_name}
                        </p>
                    </div>

                    <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                        <h1>Status:</h1>

                        <p className="font-semibold rounded">
                            {procedure.status}
                        </p>
                    </div>

                    <div className="mb-2 grid grid-cols-1 sm:grid-cols-2">
                        <h1>Date:</h1>

                        <p className="font-semibold rounded">
                            {formatDate(procedure.created_at)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Dentist Actions */}
            {currentRole === "dentist" && (
                <>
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

                    {procedure.status === "Planning" && (
                        <div className="grid grid-cols-2 gap-2 p-1">
                            <div />

                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "In Progress",
                                    )
                                }
                            >
                                In Progress
                            </button>
                        </div>
                    )}

                    {procedure.status === "In Progress" && (
                        <div className="grid grid-cols-2 gap-2 p-1">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "Planning",
                                    )
                                }
                            >
                                Planning
                            </button>

                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "Completed",
                                    )
                                }
                            >
                                Completed
                            </button>
                        </div>
                    )}

                    {procedure.status === "Completed" && (
                        <div className="grid grid-cols-2 gap-2 p-1">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() =>
                                    updateProcedureStatus(
                                        procedure.id,
                                        "In Progress",
                                    )
                                }
                            >
                                In Progress
                            </button>

                            <div />
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default BoxCondition;
