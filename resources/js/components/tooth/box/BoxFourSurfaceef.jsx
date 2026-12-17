
import React from "react";
import "../InteractivePolygon.css";

const BoxFourSurfacee = ({
                             currentTooth = {},
                             skala,
                             onSelect,
                             selectedSurface = [],
                         }) => {

    // Saved surfaces from database
    const selected = currentTooth?.surfaces || [];

    const selectedSurfaceNames = selected
        .map((item) =>
            item.surface?.surface_name ??
            item.surface_name
        )
        .filter(Boolean)
        .map((name) => name.toLowerCase().trim());

    // Condition or treatment color
    const conditionColor =
        currentTooth?.condition?.color_code ??
        currentTooth?.procedure?.color_code ??
        "#3B82F6";

    // Get tooth number
    const toothNumber =
        currentTooth?.tooth?.tooth_number ??
        currentTooth?.toothNumber ??
        currentTooth?.tooth_number;

    // Determine jaw
    const jaw =
        currentTooth?.tooth?.jaw ??
        currentTooth?.jaw ??
        ([1, 2, 5, 6].includes(
            Math.floor(Number(toothNumber) / 10)
        ) ? "upper" : "lower");

    // Surface aliases
    const aliases = {
        labial: ["labial", "buccal"],
        buccal: ["buccal", "labial"],
        palatal: ["palatal", "lingual"],
        lingual: ["lingual", "palatal"],
        mesial: ["mesial"],
        distal: ["distal"],
    };

    // Check selected surface
    const isSelected = (surfaceName) => {

        const normalizedName = surfaceName.toLowerCase();

        const names = aliases[normalizedName] || [
            normalizedName,
        ];

        return names.some((name) =>
            selectedSurfaceNames.includes(name)
        );
    };

    // Surface areas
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
                            className={`area ${
                                selectedArea ? "active" : ""
                            }`}
                            points={area.points}
                            strokeWidth="1.5"
                            paintOrder="stroke"
                            style={{
                                "--condition-color": conditionColor,
                                fill: selectedArea
                                    ? conditionColor
                                    : "white",
                                transition: "fill 0.2s ease",
                            }}
                        />
                    );

                })}

            </svg>

            <div className="content top-content"></div>
            <div className="content left-content"></div>
            <div className="content right-content"></div>
            <div className="content bottom-content"></div>

        </div>
    );
};

export default BoxFourSurfacee;
