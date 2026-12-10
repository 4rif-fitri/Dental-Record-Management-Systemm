
import React, { useEffect, useMemo, useState } from "react";

import _FourSurface from "@/components/_exam/_tooth/_main/_FourSurface.jsx";
import _FiveSurface from "@/components/_exam/_tooth/_main/_FiveSurface.jsx";

import api from "@/lib/axios.js";
import { route } from "ziggy-js";

const _treatmentTab = ({
                           toothFinding = [],
                           setShowToothCondition,
                           setCurrentTooth,
                           currentTooth,
                       }) => {
    const [teeth, setTeeth] = useState([]);
    const [selectedDentition, setSelectedDentition] = useState("all");

    // =========================================
    // TOOTH NUMBERS
    // =========================================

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

    // =========================================
    // GET TREATMENT FINDINGS
    // =========================================

    const treatmentFindings = useMemo(() => {
        return (toothFinding ?? []).filter(
            finding => finding.type === "Condition"
        );
    }, [toothFinding]);

    // =========================================
    // FETCH ALL TEETH
    // =========================================

    useEffect(() => {
        let isMounted = true;

        const getAllTooth = async () => {
            try {
                const response = await api.get(
                    route("getAllTooth")
                );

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

    // =========================================
    // GET TOOTH NUMBER FROM FINDING
    // =========================================

    const getFindingToothNumber = (finding) => {
        return (
            finding.tooth?.tooth_number ??
            teeth.find(
                tooth =>
                    Number(tooth.id) === Number(finding.tooth_id)
            )?.tooth_number
        );
    };

    // =========================================
    // GET LATEST TREATMENT LABEL
    // =========================================

    const treatmentLabelMap = useMemo(() => {
        const map = new Map();

        const sortedFindings = [...treatmentFindings].sort(
            (a, b) =>
                new Date(b.created_at) -
                new Date(a.created_at)
        );

        sortedFindings.forEach(finding => {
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

    const getToothLabel = (toothNumber) => {
        return (
            treatmentLabelMap.get(Number(toothNumber))?.code || ""
        );
    };

    // =========================================
    // SURFACE HELPERS
    // =========================================

    const getSurfaceId = (surface) => {
        return Number(
            surface.pivot?.surface_id ??
            surface.surface_id ??
            surface.id
        );
    };

    const getSurfaceColor = (finding, surface) => {
        return (
            finding.procedure?.color_code ??
            finding.condition?.color_code ??
            surface.surface_condition?.color_code ??
            surface.color_code ??
            "#FFFFFF"
        );
    };

    // =========================================
    // SELECT TOOTH
    // =========================================

    const onSelect = (tooth) => {
        console.log("Selected Tooth:", tooth);

        setCurrentTooth(tooth);
        setShowToothCondition(true);
    };

    // =========================================
    // RENDER TOOTH
    // =========================================

    const renderTooth = (tooth) => {
        const findings = treatmentFindings.filter(
            item =>
                Number(item.tooth_id) === Number(tooth.id)
        );

        const sortedFindings = [...findings].sort(
            (a, b) =>
                new Date(b.created_at) -
                new Date(a.created_at)
        );

        const latestFinding = sortedFindings[0] ?? null;

        const surfaceMap = new Map();

        sortedFindings.forEach(finding => {
            finding.surfaces?.forEach(surface => {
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

    // =========================================
    // RENDER NUMBER
    // =========================================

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

    // =========================================
    // RENDER QUADRANT
    // =========================================

    const renderQuadrant = (type, quadrant) => {
        const filtered = teeth.filter(tooth =>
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

    // =========================================
    // RENDER LABELS
    // =========================================

    const renderLabels = (numbers) => {
        return numbers.map(number => (
            <span
                key={number}
                id={`tooth-${number}`}
                className="flex h-7 justify-center items-center border text-xs font-semibold"
            >
                {getToothLabel(number)}
            </span>
        ));
    };

    // =========================================
    // RENDER PERMANENT DUAL NUMBERS
    // =========================================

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

    // =========================================
    // LAYOUT 1: ALL DENTITION
    // =========================================

    const renderAllLayout = () => (
        <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1">

            {/* Primary Upper Numbers */}
            <span></span>
            <span></span>
            <span></span>

            {renderNumber(primaryNumbers)}

            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Primary Upper Labels */}
            {renderLabels(primaryNumbers)}

            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Primary Upper Teeth */}
            {renderQuadrant("primary", 5)}
            {renderQuadrant("primary", 6)}

            {/* Permanent Upper Teeth */}
            <span></span>
            <span></span>
            <span></span>

            {renderQuadrant("permanent", 1)}
            {renderQuadrant("permanent", 2)}

            {/* Permanent Upper Labels */}
            {renderLabels(upperPermanent)}

            {/* Permanent Upper and Lower Numbers */}
            {renderDualNumber(
                upperPermanent,
                lowerPermanent
            )}

            {/* Permanent Lower Labels */}
            {renderLabels(lowerPermanent)}

            {/* Permanent Lower Teeth */}
            {renderQuadrant("permanent", 4)}
            {renderQuadrant("permanent", 3)}

            {/* Primary Lower Teeth */}
            <span></span>
            <span></span>
            <span></span>

            {renderQuadrant("primary", 8)}
            {renderQuadrant("primary", 7)}

            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Primary Lower Labels */}
            {renderLabels(primaryNumbersLower)}

            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Primary Lower Numbers */}
            {renderNumber(primaryNumbersLower)}

        </div>
    );

    // =========================================
    // LAYOUT 2: PRIMARY ONLY
    // =========================================

    const renderPrimaryLayout = () => (
        <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1">

            {/* Upper Primary Numbers */}
            <span></span>
            <span></span>
            <span></span>

            {renderNumber(primaryNumbers)}

            {/* Spacer */}
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Upper Primary Labels */}
            {renderLabels(primaryNumbers)}

            {/* Spacer */}
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Upper Primary Teeth */}
            {renderQuadrant("primary", 5)}
            {renderQuadrant("primary", 6)}

            {/* Lower Primary Teeth */}
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {renderQuadrant("primary", 8)}
            {renderQuadrant("primary", 7)}

            {/* Spacer */}
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Lower Primary Labels */}
            {renderLabels(primaryNumbersLower)}

            {/* Spacer */}
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {/* Lower Primary Numbers */}
            {renderNumber(primaryNumbersLower)}

        </div>
    );

    // =========================================
    // LAYOUT 3: PERMANENT ONLY
    // =========================================

    const renderPermanentLayout = () => (
        <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1">

            {/* Upper Permanent Numbers */}
            {renderNumber(upperPermanent)}

            {/* Upper Permanent Labels */}
            {renderLabels(upperPermanent)}

            {/* Upper Permanent Teeth */}
            {renderQuadrant("permanent", 1)}
            {renderQuadrant("permanent", 2)}

            {/* Lower Permanent Teeth */}
            {renderQuadrant("permanent", 4)}
            {renderQuadrant("permanent", 3)}

            {/* Lower Permanent Labels */}
            {renderLabels(lowerPermanent)}

            {/* Upper and Lower Permanent Numbers */}
            {renderNumber(lowerPermanent)}
        </div>
    );

    // =========================================
    // MAIN RETURN
    // =========================================

    return (
        <div className="w-full">

            {/* DENTITION FILTER */}
            <div className="flex justify-end items-center gap-2 mb-4">

                <button
                    type="button"
                    onClick={() => setSelectedDentition("all")}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
                        selectedDentition === "all"
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                    }`}
                >
                    All
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedDentition("primary")}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
                        selectedDentition === "primary"
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                    }`}
                >
                    Primary
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedDentition("permanent")}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
                        selectedDentition === "permanent"
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-600 border-gray-300 hover:bg-gray-100"
                    }`}
                >
                    Permanent
                </button>

            </div>

            {/* THREE SEPARATE LAYOUTS */}

            {selectedDentition === "all" && renderAllLayout()}

            {selectedDentition === "primary" && renderPrimaryLayout()}

            {selectedDentition === "permanent" && renderPermanentLayout()}

        </div>
    );
};

export default _treatmentTab;
