
import React from "react";
import "../InteractivePolygon.css";

const BoxFourSurfacee = ({
                             currentTooth = {},
                             skala,
                             onSelect,
                             selectedSurface = [],
                         }) => {

    // Surface yang telah disimpan dalam database
    const selected = currentTooth.surfaces || [];

    const selectedSurfaceNames = selected
        .map((item) => item.surface?.surface_name)
        .filter(Boolean)
        .map((name) => name.toLowerCase().trim());

    // Warna condition atau procedure
    const conditionColor =
        currentTooth.condition?.color_code ||
        currentTooth.procedure?.color_code ||
        "#3B82F6";

    // Tentukan jaw
    const jaw =
        currentTooth.tooth?.jaw ||
        currentTooth.jaw ||
        ([1, 2, 5, 6].includes(
            Math.floor(Number(currentTooth.toothNumber) / 10)
        ) ? "upper" : "lower");

    // Check surface berdasarkan nama
    const isSelected = (surfaceName) => {

        const aliases = {
            labial: ["labial", "buccal"],
            buccal: ["buccal", "labial"],
            palatal: ["palatal", "lingual"],
            lingual: ["lingual", "palatal"],
            mesial: ["mesial"],
            distal: ["distal"],
        };

        const names = aliases[surfaceName.toLowerCase()] || [
            surfaceName.toLowerCase()
        ];

        return names.some((name) =>
            selectedSurfaceNames.includes(name)
        );
    };

    let areas = [];

    if (jaw === "upper") {

        areas = [
            {
                id: 2,
                name: "Labial",
                points: "0,0 400,0 195,150 105,150",
            },
            {
                id: 5,
                name: "Mesial",
                points: "0,0 130,150 0,300",
            },
            {
                id: 6,
                name: "Distal",
                points: "300,0 300,300 170,150",
            },
            {
                id: 1,
                name: "Palatal",
                points: "0,300 300,300 170,150 130,150",
            },
        ];

    } else {

        areas = [
            {
                id: 2,
                name: "Labial",
                points: "0,0 400,0 195,150 105,150",
            },
            {
                id: 5,
                name: "Mesial",
                points: "0,0 130,150 0,300",
            },
            {
                id: 6,
                name: "Distal",
                points: "300,0 300,300 170,150",
            },
            {
                id: 3,
                name: "Lingual",
                points: "0,300 300,300 170,150 130,150",
            },
        ];

    }

    return (
        <div className={`container scale-${skala}`}>

            <svg
                className="shapes"
                viewBox="0 0 300 300"
            >

                {areas.map((area) => {

                    const selectedArea = isSelected(area.name);

                    return (
                        <polygon
                            key={area.id}
                            points={area.points}
                            strokeWidth="1.5"
                            paintOrder="stroke"
                            className={`area ${selectedArea ? "active" : ""}`}
                            style={{
                                fill: selectedArea
                                    ? conditionColor
                                    : "white",

                                stroke: selectedArea
                                    ? conditionColor
                                    : "#333",

                                transition: "fill 0.2s ease",
                            }}
                        />
                    );

                })}

            </svg>

            {/* Labial */}
            <div
                className={`content top-content ${
                    isSelected("Labial") ? "active" : ""
                }`}
                style={{
                    backgroundColor: isSelected("Labial")
                        ? conditionColor
                        : "white",
                }}
            />

            {/* Mesial */}
            <div
                className={`content left-content ${
                    isSelected("Mesial") ? "active" : ""
                }`}
                style={{
                    backgroundColor: isSelected("Mesial")
                        ? conditionColor
                        : "white",
                }}
            />

            {/* Distal */}
            <div
                className={`content right-content ${
                    isSelected("Distal") ? "active" : ""
                }`}
                style={{
                    backgroundColor: isSelected("Distal")
                        ? conditionColor
                        : "white",
                }}
            />

            {/* Palatal / Lingual */}
            <div
                className={`content bottom-content ${
                    isSelected(jaw === "upper" ? "Palatal" : "Lingual")
                        ? "active"
                        : ""
                }`}
                style={{
                    backgroundColor: isSelected(
                        jaw === "upper" ? "Palatal" : "Lingual"
                    )
                        ? conditionColor
                        : "white",
                }}
            />

        </div>
    );
};

export default BoxFourSurfacee;
