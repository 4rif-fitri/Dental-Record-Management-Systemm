
import React from "react";
import "./InteractivePolygon.css";

const FourSurfacee = ({
                          onSelect,
                          currentTooth = {},
                          skala,
                          surfaceCondition = [],
                          selectedSurface = [],
                      }) => {
    const conditions = Array.isArray(surfaceCondition)
        ? surfaceCondition
        : [];

    const savedSurfaces = Array.isArray(currentTooth?.surfaces)
        ? currentTooth.surfaces
        : [];

    const temporarySurfaces = Array.isArray(selectedSurface)
        ? selectedSurface
        : [];

    // Surface mapping
    let areas = [];

    if (currentTooth.jaw === "upper") {
        areas = [
            {
                id: 2,
                name: "Labial",
                points: "0,0 300,0 170,150 130,150"
            },
            {
                id: 5,
                name: "Mesial",
                points: "0,0 130,150 0,300"
            },
            {
                id: 6,
                name: "Distal",
                points: "300,0 300,300 170,150"
            },
            {
                id: 1,
                name: "Palatal",
                points: "0,300 300,300 170,150 130,150"
            }
        ];
    } else if (currentTooth.jaw === "lower") {
        areas = [
            {
                id: 2,
                name: "Labial",
                points: "0,0 300,0 170,150 130,150"
            },
            {
                id: 5,
                name: "Mesial",
                points: "0,0 130,150 0,300"
            },
            {
                id: 6,
                name: "Distal",
                points: "300,0 300,300 170,150"
            },
            {
                id: 3,
                name: "Lingual",
                points: "0,300 300,300 170,150 130,150"
            }
        ];
    }

    // Get original surface data from database
    const getSavedSurfaceData = (surfaceId) => {
        return savedSurfaces.find(
            (item) =>
                Number(item.surface_id ?? item.surface?.id) ===
                Number(surfaceId)
        ) || null;
    };

    // Check whether surface is currently selected
    const isSelected = (surfaceId) => {
        return temporarySurfaces.some(
            (item) =>
                Number(item.surface_id) === Number(surfaceId)
        );
    };

    // Get condition information from saved surface
    const getCondition = (surfaceId) => {
        const data = getSavedSurfaceData(surfaceId);

        if (!data) return null;

        const conditionId =
            data.surface_condition_id ??
            data.surface_condition?.id;

        const conditionFromList = conditions.find(
            (item) =>
                Number(item.id) === Number(conditionId)
        );

        return (
            conditionFromList ||
            data.surface_condition ||
            data.condition ||
            data.procedure ||
            null
        );
    };

    // Get surface color
    const getSurfaceColor = (surfaceId) => {
        const condition = getCondition(surfaceId);

        return condition?.color_code || "#3B82F6";
    };

    // Click surface
    const handleClickSurface = (surfaceId) => {
        onSelect?.(surfaceId);
    };

    return (
        <div className="w-full h-full flex items-center justify-center">

            <div className={`container scale-${skala}`}>

                <svg className="shapes" viewBox="0 0 300 300">

                    {areas.map((area) => {
                        const active = isSelected(area.id);
                        const color = getSurfaceColor(area.id);

                        return (
                            <polygon
                                vectorEffect="non-scaling-stroke"
                                key={area.id}
                                points={area.points}
                                className={`area ${
                                    active ? "active" : ""
                                }`}
                                strokeWidth="1.5"
                                paintOrder="stroke"
                                onClick={() =>
                                    handleClickSurface(area.id)
                                }
                                style={{
                                    fill: active ? color : "#FFFFFF",
                                    stroke: active ? color : "#333333",
                                    strokeWidth: active ? 3 : 2,
                                    cursor: "pointer",
                                    transition: "fill 0.2s ease",
                                }}
                            />
                        );
                    })}

                </svg>

            </div>

        </div>
    );
};

export default FourSurfacee;
