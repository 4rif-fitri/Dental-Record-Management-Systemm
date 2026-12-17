
import React from "react";
import "../InteractivePolygon.css";

const BoxFiveSurface = ({ currentTooth = {}, skala }) => {

    const tooth = currentTooth?.tooth;

    // Get condition or treatment color
    const conditionColor =
        currentTooth?.condition?.color_code ??
        currentTooth?.procedure?.color_code ??
        "#ffffff";

    // Selected surfaces
    const selected = currentTooth?.surfaces || [];

    const selectedSurfaceNames = selected.map(
        (item) =>
            item.surface?.surface_name ??
            item.surface_name
    );

    // Surface areas based on jaw
    let areas = [];

    if (tooth?.jaw === "upper") {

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

    } else if (tooth?.jaw === "lower") {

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

    return (
        <div className={`container scale-${skala}`}>

            <svg
                className="shapes"
                viewBox="0 0 300 300"
            >

                {areas.map((area) => {

                    const isSelected =
                        selectedSurfaceNames.includes(area.name);

                    return (
                        <polygon
                            key={area.id}
                            className={`area ${
                                isSelected ? "active" : ""
                            }`}
                            points={area.points}
                            strokeWidth="1.5"
                            paintOrder="stroke"
                            style={{
                                "--condition-color": conditionColor,
                            }}
                        />
                    );
                })}

            </svg>

            <div className="content top-content"></div>
            <div className="content left-content"></div>
            <div className="content right-content"></div>
            <div className="content bottom-content"></div>

            <div
                className={`center ${
                    selectedSurfaceNames.includes("Occlusal")
                        ? "active"
                        : ""
                }`}
                style={{
                    "--condition-color": conditionColor,
                }}
            />

        </div>
    );
};

export default BoxFiveSurface;
