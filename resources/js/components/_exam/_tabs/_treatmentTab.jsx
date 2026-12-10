
import React, { useEffect, useMemo, useState } from "react";

import _FourSurface from "@/components/_exam/_tooth/_main/_FourSurface.jsx";
import _FiveSurface from "@/components/_exam/_tooth/_main/_FiveSurface.jsx";

import api from "@/lib/axios.js";
import { route } from "ziggy-js";

const _treatmentTab = ({
                           toothFinding = [],
                           setShowToothProcedure,
                           setCurrentTooth,
                           currentTooth,
                       }) => {
    const [teeth, setTeeth] = useState([]);
    const [selectedDentition, setSelectedDentition] = useState("all");

    // Get treatment findings
    const treatmentFindings = useMemo(() => {
        return (toothFinding ?? []).filter(
            (finding) => finding.type === "Treatment"
        );
    }, [toothFinding]);

    // Fetch all teeth
    useEffect(() => {
        let isMounted = true;

        const getAllTooth = async () => {
            try {
                const response = await api.get(route("getAllTooth"));

                if (isMounted) {
                    setTeeth(response.data);
                }
            } catch (error) {
                console.error("Failed to get teeth:", error);
            }
        };

        getAllTooth();

        return () => {
            isMounted = false;
        };
    }, []);

    // Get tooth number from finding
    const getFindingToothNumber = (finding) => {
        return (
            finding.tooth?.tooth_number ??
            teeth.find(
                (tooth) =>
                    Number(tooth.id) === Number(finding.tooth_id)
            )?.tooth_number
        );
    };

    // Get latest treatment for each tooth
    const treatmentLabelMap = useMemo(() => {
        const map = new Map();

        const sortedFindings = [...treatmentFindings].sort(
            (a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
        );

        sortedFindings.forEach((finding) => {
            const toothNumber = getFindingToothNumber(finding);

            if (!toothNumber) return;

            if (!map.has(Number(toothNumber))) {
                map.set(Number(toothNumber), {
                    code:
                        finding.condition?.condition_code ??
                        finding.procedure?.procedure_code ??
                        "",
                    finding_id: finding.id,
                });
            }
        });

        return map;
    }, [treatmentFindings, teeth]);

    // Get label code
    const getToothLabel = (toothNumber) => {
        return (
            treatmentLabelMap.get(Number(toothNumber))?.code || ""
        );
    };

    // Get surface ID
    const getSurfaceId = (surface) => {
        return Number(
            surface.pivot?.surface_id ??
            surface.surface_id ??
            surface.id
        );
    };

    // Get surface color
    const getSurfaceColor = (finding, surface) => {
        return (
            finding.procedure?.color_code ??
            finding.condition?.color_code ??
            surface.surface_condition?.color_code ??
            surface.color_code ??
            "#FFFFFF"
        );
    };

    // Select tooth
    const onSelect = (tooth) => {
        console.log("Selected Tooth:", tooth);

        setCurrentTooth(tooth);
        setShowToothProcedure(true);
    };

    // Render individual tooth
    const renderTooth = (tooth) => {
        const findings = treatmentFindings.filter(
            (item) =>
                Number(item.tooth_id) === Number(tooth.id)
        );

        const sortedFindings = [...findings].sort(
            (a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
        );

        const latestFinding = sortedFindings[0] ?? null;

        const surfaceMap = new Map();

        sortedFindings.forEach((finding) => {
            finding.surfaces?.forEach((surface) => {
                const surfaceId = getSurfaceId(surface);

                if (!Number.isFinite(surfaceId)) return;

                if (!surfaceMap.has(surfaceId)) {
                    surfaceMap.set(surfaceId, {
                        surface_id: surfaceId,
                        color_code: getSurfaceColor(
                            finding,
                            surface
                        ),
                        procedure: finding.procedure,
                        condition: finding.condition,
                        surface_condition: surface.surface_condition,
                        finding_id: finding.id,
                    });
                }
            });
        });

        const selectedSurfaces = Array.from(
            surfaceMap.values()
        );

        const ToothComponent = [
            "Central Incisor",
            "Lateral Incisor",
            "Canine",
        ].includes(tooth.tooth_name)
            ? _FourSurface
            : _FiveSurface;

        return (
            <ToothComponent
                key={tooth.id}
                toothNumber={tooth.tooth_number}
                jaw={tooth.jaw}
                currentTooth={latestFinding}
                selectedSurfaces={selectedSurfaces}
                findings={findings}
                onSelect={() => onSelect(tooth)}
            />
        );
    };

    // Tooth numbers
    const primaryNumbers = [
        55, 54, 53, 52, 51,
        61, 62, 63, 64, 65,
    ];

    const primaryNumbersLower = [
        85, 84, 83, 82, 81,
        71, 72, 73, 74, 75,
    ];

    const upperPermanent = [
        18, 17, 16, 15, 14, 13, 12, 11,
        21, 22, 23, 24, 25, 26, 27, 28,
    ];

    const lowerPermanent = [
        48, 47, 46, 45, 44, 43, 42, 41,
        31, 32, 33, 34, 35, 36, 37, 38,
    ];

    // Render number row
    const renderNumber = (numbers) => {
        return numbers.map((number, index) => (
            <span
                key={`${number}-${index}`}
                className="flex justify-center items-end font-semibold"
            >
                {number}
            </span>
        ));
    };

    // Render tooth quadrant
    const renderQuadrant = (type, quadrant) => {
        const filtered = teeth.filter(
            (tooth) =>
                tooth.tooth_type === type &&
                Number(tooth.quadrant) === quadrant
        );

        const sorted = [...filtered].sort(
            (a, b) =>
                Number(a.tooth_number) -
                Number(b.tooth_number)
        );

        const ordered = [1, 4, 5, 8].includes(quadrant)
            ? [...sorted].reverse()
            : sorted;

        return ordered.map(renderTooth);
    };

    // Render treatment labels
    const renderLabels = (numbers) => {
        return numbers.map((number) => (
            <span
                key={number}
                id={`tooth-${number}`}
                className="flex h-7 justify-center items-center border text-xs"
            >
                {getToothLabel(number)}
            </span>
        ));
    };

    // Render dual permanent numbers
    const renderDualNumber = (upperNumbers, lowerNumbers) => {
        return upperNumbers.map((number, index) => (
            <span
                key={number}
                className="grid grid-rows-2 font-semibold"
            >
                <p className="flex justify-center items-start border-t-0 border-l-0 border-r-0 mb-7.5">
                    {number}
                </p>

                <p className="flex justify-center items-end">
                    {lowerNumbers[index]}
                </p>
            </span>
        ));
    };

    // Reusable 16-column row
    const renderRow = (children, className = "") => (
        <div
            className={`col-span-16 grid grid-cols-16 gap-1 ${className}`}
        >
            {children}
        </div>
    );

    // Spacer cells
    const spacers = (count) =>
        Array.from({ length: count }, (_, index) => (
            <span key={`spacer-${index}`} />
        ));

    // Primary layout
    const renderPrimaryLayout = () => (
        <div className="grid grid-cols-16 gap-y-1">

            {/* Upper primary numbers */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderNumber(primaryNumbers)}
                    {spacers(3)}
                </>
            )}

            {/* Upper primary labels */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderLabels(primaryNumbers)}
                    {spacers(3)}
                </>
            )}

            {/* Upper primary teeth */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderQuadrant("primary", 5)}
                    {renderQuadrant("primary", 6)}
                    {spacers(3)}
                </>
            )}

            {/* Lower primary teeth */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderQuadrant("primary", 8)}
                    {renderQuadrant("primary", 7)}
                    {spacers(3)}
                </>
            )}

            {/* Lower primary labels */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderLabels(primaryNumbersLower)}
                    {spacers(3)}
                </>
            )}

            {/* Lower primary numbers */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderNumber(primaryNumbersLower)}
                    {spacers(3)}
                </>
            )}
        </div>
    );

    // Permanent layout

    const renderPermanentLayout = () => (
        <div className="grid grid-cols-16 gap-y-1">

            {/* Upper Permanent Numbers */}
            {renderRow(renderNumber(upperPermanent))}

            {/* Upper Permanent Labels */}
            {renderRow(renderLabels(upperPermanent))}

            {/* Upper Permanent Teeth */}
            {renderRow(
                <>
                    {renderQuadrant("permanent", 1)}
                    {renderQuadrant("permanent", 2)}
                </>
            )}

            {/* Lower Permanent Teeth */}
            {renderRow(
                <>
                    {renderQuadrant("permanent", 4)}
                    {renderQuadrant("permanent", 3)}
                </>
            )}

            {/* Lower Permanent Labels */}
            {renderRow(renderLabels(lowerPermanent))}

            {/* Lower Permanent Numbers */}
            {renderRow(renderNumber(lowerPermanent))}

        </div>
    );


    // All dentition layout
    const renderAllLayout = () => (
        <div className="grid grid-cols-16 gap-y-1">

            {/* Upper primary numbers */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderNumber(primaryNumbers)}
                    {spacers(3)}
                </>
            )}

            {/* Upper primary labels */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderLabels(primaryNumbers)}
                    {spacers(3)}
                </>
            )}

            {/* Upper primary teeth */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderQuadrant("primary", 5)}
                    {renderQuadrant("primary", 6)}
                    {spacers(3)}
                </>
            )}

            {/* Upper permanent teeth */}
            {renderRow(
                <>
                    {renderQuadrant("permanent", 1)}
                    {renderQuadrant("permanent", 2)}
                </>
            )}

            {/* Upper permanent labels */}
            {renderRow(renderLabels(upperPermanent))}

            {/* Permanent dual numbers */}
            {renderRow(
                renderDualNumber(
                    upperPermanent,
                    lowerPermanent
                )
            )}

            {/* Lower permanent labels */}
            {renderRow(renderLabels(lowerPermanent))}

            {/* Lower permanent teeth */}
            {renderRow(
                <>
                    {renderQuadrant("permanent", 4)}
                    {renderQuadrant("permanent", 3)}
                </>
            )}

            {/* Lower primary teeth */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderQuadrant("primary", 8)}
                    {renderQuadrant("primary", 7)}
                    {spacers(3)}
                </>
            )}

            {/* Lower primary labels */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderLabels(primaryNumbersLower)}
                    {spacers(3)}
                </>
            )}

            {/* Lower primary numbers */}
            {renderRow(
                <>
                    {spacers(3)}
                    {renderNumber(primaryNumbersLower)}
                    {spacers(3)}
                </>
            )}
        </div>
    );

    return (
        <div className="w-full space-y-4">

            {/* Dentition Filter */}
            <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                    type="button"
                    onClick={() => setSelectedDentition("all")}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                        selectedDentition === "all"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                >
                    All
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedDentition("primary")}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                        selectedDentition === "primary"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                >
                    Primary
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedDentition("permanent")}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                        selectedDentition === "permanent"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                >
                    Permanent
                </button>
            </div>

            {/* Dental Chart */}
            <div className="w-full">
                <div>

                    {selectedDentition === "all" &&
                        renderAllLayout()}

                    {selectedDentition === "primary" &&
                        renderPrimaryLayout()}

                    {selectedDentition === "permanent" &&
                        renderPermanentLayout()}

                </div>
            </div>
        </div>
    );
};

export default _treatmentTab;
