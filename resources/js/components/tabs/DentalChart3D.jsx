
import React, { useState, useRef, useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

import Tooth from "../tooth/Tooth";
import Mouth from "../tooth/Mouth";

import * as THREE from "three";

const toothModels = import.meta.glob("../../assets/*.glb", {
    eager: true,
    query: "?url",
    import: "default",
});

const getToothName = (number) => {
    const digit = Number(String(number).slice(-1));
    const quadrant = Number(String(number)[0]);

    const permanentNames = {
        1: "Central Incisor",
        2: "Lateral Incisor",
        3: "Canine",
        4: "First Premolar",
        5: "Second Premolar",
        6: "First Molar",
        7: "Second Molar",
        8: "Third Molar",
    };

    const primaryNames = {
        1: "Central Incisor",
        2: "Lateral Incisor",
        3: "Canine",
        4: "First Molar",
        5: "Second Molar",
    };

    const positions = {
        1: "Upper Right",
        2: "Upper Left",
        3: "Lower Left",
        4: "Lower Right",
        5: "Upper Right",
        6: "Upper Left",
        7: "Lower Left",
        8: "Lower Right",
    };

    const isPrimary = quadrant >= 5;

    const name = isPrimary
        ? primaryNames[digit]
        : permanentNames[digit];

    return `${positions[quadrant]} ${name || "Tooth"}`;
};

// Get condition from Condition or Treatment finding
const getFindingCondition = (finding) => {
    return finding?.type === "Treatment"
        ? finding?.procedure?.condition
        : finding?.condition;
};

const getFindingLabel = (finding) => {
    return (
        getFindingCondition(finding)?.condition_name ||
        finding?.procedure?.procedure_name ||
        "Unknown"
    );
};

const getFindingColor = (finding) => {
    return (
        getFindingCondition(finding)?.color_code ||
        finding?.procedure?.color_code ||
        "#94a3b8"
    );
};

const CameraFocus = ({ controlsRef, focusPoint }) => {
    const { camera } = useThree();

    useEffect(() => {
        const controls = controlsRef.current;

        if (!controls) return;

        if (!focusPoint) {
            camera.position.set(0, 0.25, 0.75);
            controls.target.set(0, 0, 0);
            controls.update();
            return;
        }

        const target = new THREE.Vector3(
            focusPoint.x,
            focusPoint.y,
            focusPoint.z
        );

        const direction = camera.position
            .clone()
            .sub(controls.target)
            .normalize();

        const zoomDistance = 0.35;

        camera.position.copy(
            target.clone().add(
                direction.multiplyScalar(zoomDistance)
            )
        );

        controls.target.copy(target);
        controls.update();

    }, [focusPoint, camera, controlsRef]);

    return null;
};

const permanentTeeth = [
    18, 17, 16, 15, 14, 13, 12, 11,
    21, 22, 23, 24, 25, 26, 27, 28,
    48, 47, 46, 45, 44, 43, 42, 41,
    31, 32, 33, 34, 35, 36, 37, 38,
].map(number => ({
    number,
    model: toothModels[`../../assets/${number}.glb`],
}));

const primaryTeeth = [
    55, 54, 53, 52, 51,
    61, 62, 63, 64, 65,
    85, 84, 83, 82, 81,
    71, 72, 73, 74, 75,
].map(number => ({
    number,
    model: toothModels[`../../assets/${number}.glb`],
}));

const DentalChart3D = ({ toothFinding = [] }) => {

    const [selectedJaw, setSelectedJaw] = useState("all");
    const [selectedDentition, setSelectedDentition] = useState("permanent");
    const [selectedTooth, setSelectedTooth] = useState(null);
    const [focusPoint, setFocusPoint] = useState(null);

    const controlsRef = useRef();

    const [hoveredTooth, setHoveredTooth] = useState(null);
    const [clickedToothInfo, setClickedToothInfo] = useState(null);

    const displayedTooth = hoveredTooth || clickedToothInfo;

    // Include Condition and Treatment findings
    const findingsData = useMemo(() => {
        return Array.isArray(toothFinding)
            ? toothFinding.filter(finding => {
                if (finding.type === "Condition") {
                    return finding.condition != null;
                }

                if (finding.type === "Treatment") {
                    return finding.procedure?.condition != null;
                }

                return false;
            })
            : [];
    }, [toothFinding]);

    const sortLatest = (findings) => {
        return [...findings].sort((a, b) => {
            const dateCompare =
                new Date(b.created_at) - new Date(a.created_at);

            return dateCompare || Number(b.id) - Number(a.id);
        });
    };

    const getToothFindings = (toothNumber) => {
        return sortLatest(
            findingsData.filter(finding =>
                Number(finding.tooth?.tooth_number) === Number(toothNumber)
            )
        );
    };

    const getSurfaceId = (surface) => {
        return Number(
            surface.pivot?.surface_id ??
            surface.surface_id ??
            surface.id
        );
    };

    const buildSurfaceMap = (findings) => {
        const surfaceMap = new Map();

        findings.forEach(finding => {
            finding.surfaces?.forEach(surface => {
                const surfaceId = getSurfaceId(surface);

                if (!Number.isFinite(surfaceId)) return;

                if (!surfaceMap.has(surfaceId)) {
                    const surfaceCondition =
                        surface.surface_condition || null;

                    const condition = getFindingCondition(finding);

                    const conditionName =
                        surfaceCondition?.condition_name ||
                        condition?.condition_name ||
                        finding.procedure?.procedure_name ||
                        "Unknown";

                    const colorCode =
                        surfaceCondition?.color_code ||
                        condition?.color_code ||
                        finding.procedure?.color_code ||
                        "#94a3b8";

                    surfaceMap.set(surfaceId, {
                        surface_id: surfaceId,
                        surface_name:
                            surface.surface?.surface_name ||
                            surface.surface_name ||
                            "Unknown",

                        surface_condition_id:
                            surface.surface_condition_id ?? null,

                        surface_condition: surfaceCondition,

                        finding_id: finding.id,

                        condition: condition,

                        procedure: finding.procedure || null,

                        condition_name: conditionName,

                        color_code: colorCode,

                        finding_type: finding.type,
                    });
                }
            });
        });

        return Array.from(surfaceMap.values());
    };

    const renderTooth = (tooth) => {
        const findings = getToothFindings(tooth.number);

        const conditionFindings = findings.filter(
            finding => finding.type === "Condition"
        );

        const treatmentFindings = findings.filter(
            finding => finding.type === "Treatment"
        );

        const latestCondition = conditionFindings[0] || null;
        const latestTreatment = treatmentFindings[0] || null;

        const selectedSurfaces = buildSurfaceMap(findings);

        if (!tooth.model) {
            console.error(`Model ${tooth.number}.glb tidak dijumpai`);
            return null;
        }

        return (
            <Tooth
                key={tooth.number}
                toothNumber={tooth.number}
                model={tooth.model}
                position={[0, -0.175, 0]}
                rotation={[0, 0, 0]}
                selectedSurfaces={selectedSurfaces}
                finding={latestCondition || latestTreatment}
                findings={findings}
                isSelected={selectedTooth === tooth.number}
                hasSelection={selectedTooth !== null}
                onHover={setHoveredTooth}
                onSelect={(number, point, info) => {
                    if (selectedTooth === number) {
                        setSelectedTooth(null);
                        setFocusPoint(null);
                        setClickedToothInfo(null);
                    } else {
                        setSelectedTooth(number);
                        setFocusPoint(point);

                        setClickedToothInfo({
                            ...info,
                            finding: latestCondition,
                            treatment: latestTreatment,
                            surfaces: selectedSurfaces,
                        });
                    }
                }}
            />
        );
    };

    const selectedTeeth =
        selectedDentition === "primary"
            ? primaryTeeth
            : selectedDentition === "permanent"
                ? permanentTeeth
                : [...permanentTeeth, ...primaryTeeth];

    const filteredTeeth = selectedTeeth.filter(tooth => {
        const firstDigit = String(tooth.number)[0];

        const isUpper = ["1", "2", "5", "6"].includes(firstDigit);
        const isLower = ["3", "4", "7", "8"].includes(firstDigit);

        return (
            selectedJaw === "all" ||
            (selectedJaw === "upper" && isUpper) ||
            (selectedJaw === "lower" && isLower)
        );
    });

    const showPrimary =
        selectedDentition === "primary" ||
        selectedDentition === "all";

    const showPermanent =
        selectedDentition === "permanent" ||
        selectedDentition === "all";

    const selectClass =
        "select w-full max-w-xs rounded-none border border-black bg-white text-sm font-semibold text-black shadow-[2px_2px_0px_#000] outline-none focus:border-black focus:bg-[#f1f0f5] focus:outline-none";

    return (
        <>
            {/* FILTERS */}

            <div className="flex flex-wrap items-center justify-end gap-4">

                <div className="flex items-center gap-3 p-1">
                    <label className="text-sm font-bold text-black">
                        Dentition:
                    </label>

                    <select
                        className={selectClass}
                        value={selectedDentition}
                        onChange={(e) => {
                            setSelectedDentition(e.target.value);
                            setSelectedTooth(null);
                            setFocusPoint(null);
                            setClickedToothInfo(null);
                        }}
                    >
                        <option value="primary">Primary</option>
                        <option value="permanent">Permanent</option>
                        <option value="all">All</option>
                    </select>
                </div>

                <div className="flex items-center gap-3 p-1">
                    <label className="text-sm font-bold text-black">
                        Jaw:
                    </label>

                    <select
                        className={selectClass}
                        value={selectedJaw}
                        onChange={(e) => {
                            setSelectedJaw(e.target.value);
                            setSelectedTooth(null);
                            setFocusPoint(null);
                            setClickedToothInfo(null);
                        }}
                    >
                        <option value="upper">Upper</option>
                        <option value="lower">Lower</option>
                        <option value="all">All</option>
                    </select>
                </div>

            </div>

            <div className="relative h-160 gap-0 overflow-hidden border border-black bg-[#0f172a]">

                {/* TOOTH INFORMATION */}

                {displayedTooth && (
                    <div
                        className="
                            pointer-events-none
                            absolute left-3 top-3 z-20
                            w-80
                            border border-black
                            bg-white p-3
                            text-black
                            shadow-[3px_3px_0px_#000]
                        "
                    >

                        <div className="border-b border-black pb-2">
                            <div className="text-sm font-bold text-black">
                                FDI #{displayedTooth.toothNumber}
                            </div>

                            <div className="mt-1 text-base font-bold text-black">
                                {getToothName(displayedTooth.toothNumber)}
                            </div>

                            <div className="mt-1 text-xs font-semibold text-gray-500">
                                {Number(String(displayedTooth.toothNumber)[0]) >= 5
                                    ? "Primary"
                                    : "Permanent"}
                            </div>
                        </div>

                        {/* MAIN CONDITION */}

                        <div className="mt-3 flex justify-between gap-2 text-xs">
                            <span className="font-semibold text-gray-500">
                                Condition
                            </span>

                            <span
                                className="text-right font-bold"
                                style={{
                                    color:
                                        getFindingColor(displayedTooth.finding)
                                }}
                            >
                                {getFindingCondition(displayedTooth.finding)?.condition_name ||
                                    "No Record"}
                            </span>
                        </div>

                        {/* TREATMENT */}

                        {displayedTooth.treatment && (
                            <div className="mt-2 flex justify-between gap-2 text-xs">
                                <span className="font-semibold text-gray-500">
                                    Treatment
                                </span>

                                <span
                                    className="text-right font-bold"
                                    style={{
                                        color:
                                            displayedTooth.treatment.procedure?.color_code ||
                                            "#94a3b8"
                                    }}
                                >
                                    {displayedTooth.treatment.procedure?.procedure_name ||
                                        "No Record"}
                                </span>
                            </div>
                        )}

                        {/* SURFACE CONDITIONS */}

                        <div className="mt-4 border-b border-black pb-2">
                            <div className="text-sm font-bold text-black">
                                Surface Conditions
                            </div>
                        </div>

                        <div className="mt-2 space-y-2">
                            {displayedTooth.surfaces?.length > 0 ? (
                                displayedTooth.surfaces.map(surface => (
                                    <div
                                        key={surface.surface_id}
                                        className="flex justify-between gap-2 text-xs"
                                    >
                                        <span className="font-semibold text-gray-500">
                                            {surface.surface_name}
                                        </span>

                                        <span
                                            className="text-right font-bold"
                                            style={{
                                                color:
                                                    surface.color_code ||
                                                    "#94a3b8"
                                            }}
                                        >
                                            {surface.condition_name || "Unknown"}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-xs font-medium text-gray-500">
                                    No surface records found
                                </div>
                            )}
                        </div>

                    </div>
                )}

                {/* THREE.JS CANVAS */}

                <Canvas
                    key={selectedDentition}
                    camera={{
                        position: [0, 0.25, 0.75]
                    }}
                >

                    <ambientLight intensity={2} />

                    <OrbitControls
                        ref={controlsRef}
                        enableDamping
                        minDistance={0.2}
                        maxDistance={2}
                    />

                    <CameraFocus
                        controlsRef={controlsRef}
                        focusPoint={focusPoint}
                    />

                    {/* MAXILLA */}

                    {selectedJaw !== "lower" && (
                        <>
                            {showPermanent && (
                                <Mouth
                                    toothNumber="maxilla"
                                    model={toothModels["../../assets/ma.glb"]}
                                    position={[0, -0.175, 0]}
                                    rotation={[0, 0, 0]}
                                    hasSelection={selectedTooth !== null}
                                />
                            )}

                            {showPrimary && (
                                <Mouth
                                    toothNumber="maxilla"
                                    model={toothModels["../../assets/ma2.glb"]}
                                    position={[0, -0.175, 0]}
                                    rotation={[0, 0, 0]}
                                    hasSelection={selectedTooth !== null}
                                />
                            )}
                        </>
                    )}

                    {/* MANDIBLE */}

                    {selectedJaw !== "upper" && (
                        <>
                            {showPermanent && (
                                <Mouth
                                    toothNumber="mandible"
                                    model={toothModels["../../assets/mb.glb"]}
                                    position={[0, -0.175, 0]}
                                    rotation={[0, 0, 0]}
                                    hasSelection={selectedTooth !== null}
                                />
                            )}

                            {showPrimary && (
                                <Mouth
                                    toothNumber="mandible"
                                    model={toothModels["../../assets/mb2.glb"]}
                                    position={[0, -0.175, 0]}
                                    rotation={[0, 0, 0]}
                                    hasSelection={selectedTooth !== null}
                                />
                            )}
                        </>
                    )}

                    {/* INDIVIDUAL TEETH */}

                    {filteredTeeth.map(renderTooth)}

                </Canvas>
            </div>
        </>
    );
};

export default DentalChart3D;
