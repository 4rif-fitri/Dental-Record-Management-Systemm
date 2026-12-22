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

    const [archView, setArchView] = useState({
        primary: "straight",
        permanent: "straight",
    });

    // ==========================================
    // ARCH SETTINGS
    // ==========================================

    const archSettings = {
        primary: {
            startAngle: -90,
            endAngle: 90,
            radius: 300,
            gap: 450,
            width: 700,
            height: 340,
        },

        permanent: {
            startAngle: -90,
            endAngle: 90,
            radius: 300,
            gap: 450,
            width: 700,
            height: 340,
        },
    };

    // ==========================================
    // FINDINGS
    // ==========================================

    const treatmentFindings = useMemo(() => {
        return (toothFinding ?? []).filter(
            finding =>
                finding.type === "Treatment" &&
                finding.procedure != null
        );
    }, [toothFinding]);
    // ==========================================
    // FETCH TEETH
    // ==========================================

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

    // ==========================================
    // FINDING HELPERS
    // ==========================================

    const getFindingToothNumber = (finding) => {
        return (
            finding.tooth?.tooth_number ??
            teeth.find(
                tooth => Number(tooth.id) === Number(finding.tooth_id)
            )?.tooth_number
        );
    };

    const getFindingCondition = (finding) => {
        return finding.procedure?.condition ?? null;
    };

    // ==========================================
    // CONDITION LABEL MAP
    // ==========================================

    const treatmentLabelMap = useMemo(() => {
        const map = new Map();

        const sortedFindings = [...treatmentFindings].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );

        sortedFindings.forEach(finding => {
            const toothNumber = getFindingToothNumber(finding);

            if (!toothNumber) return;

            if (!map.has(Number(toothNumber))) {
                const condition = getFindingCondition(finding);

                map.set(Number(toothNumber), {
                    code:
                        condition?.condition_code ??
                        finding.procedure?.procedure_code ??
                        "",
                    finding_id: finding.id,
                });
            }
        });

        return map;
    }, [treatmentFindings, teeth]);

    const getToothLabel = (toothNumber) => {
        return treatmentLabelMap.get(Number(toothNumber))?.code || "";
    };

    // ==========================================
    // SURFACE HELPERS
    // ==========================================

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
            surface.surface_condition?.color_code ??
            surface.color_code ??
            "#FFFFFF"
        );
    };

    // ==========================================
    // SELECT TOOTH - OPEN MODAL
    // ==========================================

    const onSelect = (tooth) => {
        setCurrentTooth(tooth);
        setShowToothProcedure(true);
    };

    // ==========================================
    // RENDER TOOTH
    // ==========================================

    const renderTooth = (tooth, position = null, arch = "upper") => {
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
                        color_code: getSurfaceColor(finding, surface),
                        procedure: finding.procedure,
                        condition: getFindingCondition(finding),
                        surface_condition: surface.surface_condition,
                        finding_id: finding.id,
                        type: finding.type,
                    });
                }
            });
        });

        const selectedSurfaces = Array.from(surfaceMap.values());

        const ToothComponent = [
            "Central Incisor",
            "Lateral Incisor",
            "Canine",
        ].includes(tooth.tooth_name)
            ? _FourSurface
            : _FiveSurface;

        const isLower = arch === "lower";

        return (
            <div
                key={tooth.id}
                className="flex min-w-0 flex-col items-center gap-2"
                style={
                    position
                        ? {
                            position: "absolute",
                            left: "50%",
                            top: 0,
                            transform: `
translate(
    calc(-50% + ${position.x}px),
${position.y}px
)
rotate(${position.rotate}deg)
`,
                            transformOrigin: "center center",
                        }
                        : undefined
                }
            >
                {/* Upper Number and Label */}
                {!isLower && (
                    <>
                        <span className="flex items-center justify-center font-semibold text-black">
                            {tooth.tooth_number}
                        </span>

                        <span
                            id={`tooth-${tooth.tooth_number}`}
                            className="flex h-7 w-full items-center justify-center border border-black bg-[#f1f0f5] text-xs font-bold text-black"
                        >
                            {getToothLabel(tooth.tooth_number)}
                        </span>
                    </>
                )}

                {/* Clickable Tooth */}
                <ToothComponent
                    toothNumber={tooth.tooth_number}
                    jaw={tooth.jaw}
                    currentTooth={latestFinding}
                    selectedSurfaces={selectedSurfaces}
                    findings={findings}
                    onSelect={() => onSelect(tooth)}
                />

                {/* Lower Number and Label */}
                {isLower && (
                    <>
                        <span className="flex items-center justify-center font-semibold text-black">
                            {tooth.tooth_number}
                        </span>

                        <span
                            id={`tooth-${tooth.tooth_number}`}
                            className="flex h-7 w-full items-center justify-center border border-black bg-[#f1f0f5] text-xs font-bold text-black"
                        >
                            {getToothLabel(tooth.tooth_number)}
                        </span>
                    </>
                )}
            </div>
        );
    };

    // ==========================================
    // QUADRANT
    // ==========================================

    const getQuadrantTeeth = (type, quadrant) => {
        const filtered = teeth.filter(
            tooth =>
                tooth.tooth_type === type &&
                Number(tooth.quadrant) === quadrant
        );

        const sorted = [...filtered].sort(
            (a, b) =>
                Number(a.tooth_number) - Number(b.tooth_number)
        );

        return [1, 4, 5, 8].includes(quadrant)
            ? [...sorted].reverse()
            : sorted;
    };

    const renderQuadrant = (type, quadrant) => {
        const arch = [5, 6, 1, 2].includes(quadrant)
            ? "upper"
            : "lower";

        return getQuadrantTeeth(type, quadrant).map(tooth =>
            renderTooth(tooth, null, arch)
        );
    };

    // ==========================================
    // ARCH POSITION
    // ==========================================

    const getArchPosition = (index, totalTeeth, arch, type) => {
        const {
            startAngle,
            endAngle,
            radius,
        } = archSettings[type];

        const angle =
            startAngle +
            (index * (endAngle - startAngle)) /
                (totalTeeth - 1);

        const radians = (angle * Math.PI) / 180;

        const x = radius * Math.sin(radians);
        const y = radius * (1 - Math.cos(radians));

        return {
            x,
            y: arch === "upper" ? y : -y,
            rotate: arch === "upper" ? angle : -angle,
        };
    };

    // ==========================================
    // ANGLE ARCH
    // ==========================================

    const renderDentalArch = (type, arch) => {
        const isPrimary = type === "primary";

        const numbers = isPrimary
            ? arch === "upper"
                ? [55, 54, 53, 52, 51, 61, 62, 63, 64, 65]
                : [85, 84, 83, 82, 81, 71, 72, 73, 74, 75]
            : arch === "upper"
                ? [
                    18, 17, 16, 15, 14, 13, 12, 11,
                    21, 22, 23, 24, 25, 26, 27, 28,
                ]
                : [
                    48, 47, 46, 45, 44, 43, 42, 41,
                    31, 32, 33, 34, 35, 36, 37, 38,
                ];

        const quadrantOrder = isPrimary
            ? arch === "upper"
                ? [5, 6]
                : [8, 7]
            : arch === "upper"
                ? [1, 2]
                : [4, 3];

        const orderedTeeth = quadrantOrder.flatMap(quadrant =>
            getQuadrantTeeth(type, quadrant)
        );

        const toothMap = new Map(
            orderedTeeth.map(tooth => [
                Number(tooth.tooth_number),
                tooth,
            ])
        );

        const settings = archSettings[type];

        return (
            <div
                className="relative mx-auto"
                style={{
                    width: `${settings.width}px`,
                    height: `${settings.height}px`,
                }}
            >
                {numbers.map((number, index) => {
                    const tooth = toothMap.get(Number(number));

                    if (!tooth) return null;

                    const position = getArchPosition(
                        index,
                        numbers.length,
                        arch,
                        type
                    );

                    return renderTooth(tooth, position, arch);
                })}
            </div>
        );
    };

    // ==========================================
    // STRAIGHT ARCH
    // ==========================================

    const renderStraightArch = (type, arch) => {
        const isPrimary = type === "primary";

        const quadrantOrder = isPrimary
            ? arch === "upper"
                ? [5, 6]
                : [8, 7]
            : arch === "upper"
                ? [1, 2]
                : [4, 3];

        const orderedTeeth = quadrantOrder.flatMap(quadrant =>
            getQuadrantTeeth(type, quadrant)
        );

        return (
            <div
                className="mx-auto flex w-full items-start justify-center gap-1"
                style={{
                    maxWidth: isPrimary ? "900px" : "1400px",
                }}
            >
                {orderedTeeth.map(tooth =>
                    renderTooth(tooth, null, arch)
                )}
            </div>
        );
    };

    // ==========================================
    // PRIMARY LAYOUT
    // ==========================================

    const renderPrimaryLayout = () => {
        const view = archView.primary;

        return (
            <div className="flex flex-col items-center">
                <div className="w-full">
                    {view === "angle"
                        ? renderDentalArch("primary", "upper")
                        : renderStraightArch("primary", "upper")}
                </div>

                <div
                    className="w-full"
                    style={{
                        marginTop:
                            view === "angle"
                                ? `${archSettings.primary.gap}px`
                                : "40px",
                    }}
                >
                    {view === "angle"
                        ? renderDentalArch("primary", "lower")
                        : renderStraightArch("primary", "lower")}
                </div>
            </div>
        );
    };

    // ==========================================
    // PERMANENT LAYOUT
    // ==========================================

    const renderPermanentLayout = () => {
        const view = archView.permanent;

        return (
            <div className="flex flex-col items-center">
                <div className="w-full">
                    {view === "angle"
                        ? renderDentalArch("permanent", "upper")
                        : renderStraightArch("permanent", "upper")}
                </div>

                <div
                    className="w-full"
                    style={{
                        marginTop:
                            view === "angle"
                                ? `${archSettings.permanent.gap}px`
                                : "40px",
                    }}
                >
                    {view === "angle"
                        ? renderDentalArch("permanent", "lower")
                        : renderStraightArch("permanent", "lower")}
                </div>
            </div>
        );
    };

    // ==========================================
    // ALL LAYOUT
    // ==========================================

    const renderAllLayout = () => (
        <div className="grid grid-cols-16 gap-y-1">

            <div className="col-span-16 grid grid-cols-16 gap-1">
                <span />
                <span />
                <span />
                {renderQuadrant("primary", 5)}
                {renderQuadrant("primary", 6)}
                <span />
                <span />
                <span />
            </div>

            <div className="col-span-16 grid grid-cols-16 gap-1">
                {renderQuadrant("permanent", 1)}
                {renderQuadrant("permanent", 2)}
            </div>

            <div className="col-span-16 grid grid-cols-16 gap-1">
                {renderQuadrant("permanent", 4)}
                {renderQuadrant("permanent", 3)}
            </div>

            <div className="col-span-16 grid grid-cols-16 gap-1">
                <span />
                <span />
                <span />
                {renderQuadrant("primary", 8)}
                {renderQuadrant("primary", 7)}
                <span />
                <span />
                <span />
            </div>

        </div>
    );

    // ==========================================
    // BUTTON STYLES
    // ==========================================

    const filterButtonClass = type =>
        `border border-black px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition ${
    selectedDentition === type
        ? "bg-[#c5f36a]"
        : "bg-white hover:bg-[#f1f0f5]"
}`;

    const viewButtonClass = type =>
        `border-2 border-black px-5 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition ${
    archView[selectedDentition] === type
        ? "bg-[#c5f36a]"
        : "bg-white hover:bg-[#f1f0f5]"
}`;

    // ==========================================
    // RETURN
    // ==========================================

    return (
        <div className="w-full space-y-4">

            {/* DENTITION FILTER */}
            <div className="flex flex-wrap items-center justify-end gap-2">

                <button
                    type="button"
                    onClick={() => setSelectedDentition("all")}
                    className={filterButtonClass("all")}
                >
                    All
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedDentition("primary")}
                    className={filterButtonClass("primary")}
                >
                    Primary
                </button>

                <button
                    type="button"
                    onClick={() => setSelectedDentition("permanent")}
                    className={filterButtonClass("permanent")}
                >
                    Permanent
                </button>

            </div>

            {/* STRAIGHT / ANGLE TOGGLE */}
            {selectedDentition !== "all" && (
                <div className="flex justify-end gap-2">

                    <button
                        type="button"
                        onClick={() =>
                            setArchView(prev => ({
                                ...prev,
                                [selectedDentition]: "straight",
                            }))
                        }
                        className={viewButtonClass("straight")}
                    >
                        Straight
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setArchView(prev => ({
                                ...prev,
                                [selectedDentition]: "angle",
                            }))
                        }
                        className={viewButtonClass("angle")}
                    >
                        Angle
                    </button>

                </div>
            )}

            {/* DENTAL CHART */}
            <div className="w-full overflow-x-auto">

                {selectedDentition === "all" && renderAllLayout()}

                {selectedDentition === "primary" && renderPrimaryLayout()}

                {selectedDentition === "permanent" && renderPermanentLayout()}

            </div>

        </div>
    );
};

export default _treatmentTab;
