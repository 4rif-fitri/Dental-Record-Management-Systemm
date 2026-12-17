
import React from "react";
import "./InteractivePolygon.css";

const FiveSurfacee = ({
                          onSelect,
                          currentTooth,
                          skala,
                          selectedSurface = [],
                      }) => {

    let areas = [];

    if (currentTooth.jaw === "upper") {
        areas = [
            {
                id: 7,
                name: "Buccal",
                points: "0,0 400,0 195,150 105,150",
            },
            {
                id: 5,
                name: "Mesial",
                points: "0,0 150,150 0,300",
            },
            {
                id: 6,
                name: "Distal",
                points: "300,0 300,300 170,150",
            },
            {
                id: 1,
                name: "Palatal",
                points: "0,300 300,300 195,180 105,180",
            },
        ];
    } else if (currentTooth.jaw === "lower") {
        areas = [
            {
                id: 7,
                name: "Buccal",
                points: "0,0 400,0 195,150 105,150",
            },
            {
                id: 5,
                name: "Mesial",
                points: "0,0 150,170 0,300",
            },
            {
                id: 6,
                name: "Distal",
                points: "300,0 300,300 170,150",
            },
            {
                id: 3,
                name: "Lingual",
                points: "0,300 300,300 195,180 105,180",
            },
        ];
    }

    // Check whether surface is selected
    const isSelected = (surfaceId) => {
        return selectedSurface.some(
            (item) =>
                Number(item.surface_id) === Number(surfaceId)
        );
    };

    // Handle surface click
    const handleClick = (surfaceId) => {
        onSelect?.(surfaceId);
    };

    const bottomSurfaceId =
        currentTooth.jaw === "upper" ? 1 : 3;

    return (
        <div className="w-full h-full flex gap-2 items-center justify-center">

            {/* Tooth diagram */}
            <span className="flex items-center justify-center">

                <div className={`container scale-${skala}`}>

                    <svg className="shapes" viewBox="0 0 300 300">

                        {areas.map((area) => {
                            const selected = isSelected(area.id);

                            return (
                                <polygon
                                    key={area.id}
                                    className={`area ${selected ? "active" : ""}`}
                                    points={area.points}
                                    onClick={() => handleClick(area.id)}
                                    strokeWidth="1.5"
                                    paintOrder="stroke"
                                    style={{
                                        fill: selected
                                            ? "#3B82F6"
                                            : "#FFFFFF",
                                        stroke: selected
                                            ? "#1D4ED8"
                                            : "#333333",
                                        strokeWidth: selected ? 3 : 2,
                                        cursor: "pointer",
                                        transition: "fill 0.2s ease",
                                    }}
                                />
                            );
                        })}

                    </svg>

                    {/* Buccal */}
                    <div
                        className={`content top-content ${isSelected(7) ? "active" : ""}`}
                        onClick={() => handleClick(7)}
                        style={{
                            backgroundColor: isSelected(7)
                                ? "#3B82F6"
                                : "#FFFFFF",
                            cursor: "pointer",
                        }}
                    />

                    {/* Mesial */}
                    <div
                        className={`content left-content ${isSelected(5) ? "active" : ""}`}
                        onClick={() => handleClick(5)}
                        style={{
                            backgroundColor: isSelected(5)
                                ? "#3B82F6"
                                : "#FFFFFF",
                            cursor: "pointer",
                        }}
                    />

                    {/* Distal */}
                    <div
                        className={`content right-content ${isSelected(6) ? "active" : ""}`}
                        onClick={() => handleClick(6)}
                        style={{
                            backgroundColor: isSelected(6)
                                ? "#3B82F6"
                                : "#FFFFFF",
                            cursor: "pointer",
                        }}
                    />

                    {/* Palatal / Lingual */}
                    <div
                        className={`content bottom-content ${isSelected(bottomSurfaceId) ? "active" : ""}`}
                        onClick={() => handleClick(bottomSurfaceId)}
                        style={{
                            backgroundColor: isSelected(bottomSurfaceId)
                                ? "#3B82F6"
                                : "#FFFFFF",
                            cursor: "pointer",
                        }}
                    />

                    {/* Occlusal - ID 4 */}
                    <div
                        className={`center ${isSelected(4) ? "active" : ""}`}
                        onClick={() => handleClick(4)}
                        style={{
                            backgroundColor: isSelected(4)
                                ? "#3B82F6"
                                : "#FFFFFF",
                            cursor: "pointer",
                        }}
                    />

                </div>

            </span>

        </div>
    );
};

export default FiveSurfacee;
