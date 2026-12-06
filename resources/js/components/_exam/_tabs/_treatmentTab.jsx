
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

    // Get treatment findings
    const treatmentFindings = useMemo(() => {
        return (toothFinding ?? []).filter(
            finding => finding.type === "Treatment"
        );
    }, [toothFinding]);

    // Fetch all teeth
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
                console.error(
                    "Failed to get teeth:",
                    error
                );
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
                tooth =>
                    Number(tooth.id) ===
                    Number(finding.tooth_id)
            )?.tooth_number
        );
    };

    // Get latest treatment for each tooth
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

            // Keep latest finding only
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

    // Get surface ID from Laravel relationship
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
            "Canine"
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

    // Primary upper numbers
    const primaryNumbers = [
        55, 54, 53, 52, 51,
        61, 62, 63, 64, 65
    ];

    // Permanent upper and lower numbers
    const upperPermanent = [
        18, 17, 16, 15, 14, 13, 12, 11,
        21, 22, 23, 24, 25, 26, 27, 28
    ];

    const lowerPermanent = [
        48, 47, 46, 45, 44, 43, 42, 41,
        31, 32, 33, 34, 35, 36, 37, 38
    ];

    // Primary lower numbers
    const primaryNumbersLower = [
        85, 84, 83, 82, 81,
        71, 72, 73, 74, 75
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

    // Render treatment labels
    const renderLabels = (numbers) => {

        return numbers.map(number => (

            <span
                key={number}
                id={`tooth-${number}`}
                className="flex h-7 justify-center border"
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

    return (

        <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1">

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


            {/* Primary upper labels */}
            {renderLabels([
                55, 54, 53, 52, 51,
                61, 62, 63, 64, 65
            ])}


            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>


            {/* Primary upper teeth */}
            {renderQuadrant("primary", 5)}
            {renderQuadrant("primary", 6)}


            <span></span>
            <span></span>
            <span></span>


            {/* Permanent upper teeth */}
            {renderQuadrant("permanent", 1)}
            {renderQuadrant("permanent", 2)}


            {/* Permanent upper labels */}
            {renderLabels([
                18, 17, 16, 15, 14, 13, 12, 11,
                21, 22, 23, 24, 25, 26, 27, 28
            ])}


            {renderDualNumber(
                upperPermanent,
                lowerPermanent
            )}


            {/* Permanent lower labels */}
            {renderLabels([
                48, 47, 46, 45, 44, 43, 42, 41,
                31, 32, 33, 34, 35, 36, 37, 38
            ])}


            {/* Permanent lower teeth */}
            {renderQuadrant("permanent", 4)}
            {renderQuadrant("permanent", 3)}


            <span></span>
            <span></span>
            <span></span>


            {/* Primary lower teeth */}
            {renderQuadrant("primary", 8)}
            {renderQuadrant("primary", 7)}


            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>


            {/* Primary lower labels */}
            {renderLabels([
                85, 84, 83, 82, 81,
                71, 72, 73, 74, 75
            ])}


            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>

            {renderNumber(primaryNumbersLower)}

        </div>

    );

};

export default _treatmentTab;
