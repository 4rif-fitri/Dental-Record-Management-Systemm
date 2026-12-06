import React, { useEffect, useMemo, useState } from "react";
import _FourSurface from "@/components/_exam/_tooth/_main/_FourSurface.jsx";
import _FiveSurface from "@/components/_exam/_tooth/_main/_FiveSurface.jsx";
import api from "@/lib/axios.js";
import { route } from "ziggy-js";

const _treatmentTab = ({
                           toothFinding = [],
                           setShowToothProcedure,
                           setCurrentTooth,
                           currentTooth
                       }) => {

    const [teeth, setTeeth] = useState([]);

    const treatmentFindings = useMemo(() => {
        return (toothFinding ?? []).filter(
            finding => finding.type === "Treatment"
        );
    }, [toothFinding]);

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

    useEffect(() => {

        treatmentFindings.forEach(finding => {

            const toothNumber =
                finding.tooth?.tooth_number ??
                teeth.find(
                    tooth => Number(tooth.id) === Number(finding.tooth_id)
                )?.tooth_number;

            if (!toothNumber) return;

            const element = document.getElementById(
                `tooth-${toothNumber}`
            );

            if (element) {
                element.innerText =
                    finding.condition?.condition_code ??
                    finding.procedure?.procedure_code ??
                    "";
            }

        });

    }, [treatmentFindings, teeth]);


    // Get surface ID daripada relationship Laravel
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

    const onSelect = (tooth) => {
        console.log("Selected Tooth:", tooth);

        setCurrentTooth(tooth);
        setShowToothProcedure(true);
    };

    const renderTooth = (tooth) => {

        const findings = treatmentFindings.filter(
            item => Number(item.tooth_id) === Number(tooth.id)
        );

        const sortedFindings = [...findings].sort(
            (a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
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

    const primaryNumbers = [
        55, 54, 53, 52, 51,
        61, 62, 63, 64, 65
    ];

    const upperPermanent = [
        18, 17, 16, 15, 14, 13, 12, 11,
        21, 22, 23, 24, 25, 26, 27, 28
    ];

    const lowerPermanent = [
        48, 47, 46, 45, 44, 43, 42, 41,
        31, 32, 33, 34, 35, 36, 37, 38
    ];

    const primaryNumbersLower = [
        85, 84, 83, 82, 81,
        71, 72, 73, 74, 75
    ];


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

    const renderQuadrant = (type, quadrant) => {

        const filtered = teeth.filter(tooth =>
            tooth.tooth_type === type &&
            Number(tooth.quadrant) === quadrant
        );

        const sorted = [...filtered].sort(
            (a, b) =>
                Number(a.tooth_number) - Number(b.tooth_number)
        );

        const ordered = [1, 4, 5, 8].includes(quadrant)
            ? [...sorted].reverse()
            : sorted;

        return ordered.map(renderTooth);

    };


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
            {[55, 54, 53, 52, 51, 61, 62, 63, 64, 65].map(number => (
                <span
                    key={number}
                    id={`tooth-${number}`}
                    className="flex h-7 justify-center border"
                ></span>
            ))}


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
            {[
                18, 17, 16, 15, 14, 13, 12, 11,
                21, 22, 23, 24, 25, 26, 27, 28
            ].map(number => (

                <span
                    key={number}
                    id={`tooth-${number}`}
                    className="flex h-7 justify-center border"
                ></span>

            ))}


            {renderDualNumber(
                upperPermanent,
                lowerPermanent
            )}


            {/* Permanent lower labels */}
            {[
                48, 47, 46, 45, 44, 43, 42, 41,
                31, 32, 33, 34, 35, 36, 37, 38
            ].map(number => (

                <span
                    key={number}
                    id={`tooth-${number}`}
                    className="flex h-7 justify-center border"
                ></span>

            ))}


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
            {[
                85, 84, 83, 82, 81,
                71, 72, 73, 74, 75
            ].map(number => (

                <span
                    key={number}
                    id={`tooth-${number}`}
                    className="flex h-7 justify-center border"
                ></span>

            ))}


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
