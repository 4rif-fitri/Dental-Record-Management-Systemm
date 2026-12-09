import React from "react";
import "../InteractivePolygon.css";

const BoxFourSurfacee = ({
                             currentTooth = {},
                             skala,
                             onSelect,
                             selectedSurface = []
                         }) => {

    const selected = currentTooth.surfaces || [];

    const selectedSurfaceNames = selected.map(
        (item) => item.surface?.surface_name
    );

    let conditionColor

    if(currentTooth.condition === null){
        conditionColor = currentTooth?.procedure.color_code;
    }else{
        conditionColor = currentTooth?.condition.color_code;
    }
    const jaww = [1, 2, 5, 6].includes(
        Math.floor(Number(currentTooth.toothNumber) / 10)
    ) ? "upper" : "lower";


    let areas = [];

    if (jaww === "upper") {

        areas = [
            {
                id: 2,
                name: "Labial",
                points: "0,0 400,0 195,150 105,150"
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

    } else {

        areas = [
            {
                id: 2,
                name: "Labial",
                points: "0,0 400,0 195,150 105,150"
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

    return (
        <div className={`container scale-${skala}`}>

            <svg className="shapes" viewBox="0 0 300 300">

                {areas.map((area) => {

                    const isSelected = selectedSurfaceNames.includes(area.name);

                    return (
                        <polygon
                            key={area.name}
                            className="area"
                            points={area.points}
                            strokeWidth="1.5"
                            paintOrder="stroke"
                            style={{
                                fill: isSelected ? conditionColor : "white"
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
