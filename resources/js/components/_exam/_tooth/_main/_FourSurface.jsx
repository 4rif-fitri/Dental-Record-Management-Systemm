
import React from "react";
import "./InteractivePolygon.css";

const _FourSurface = ({onSelect,toothNumber,currentTooth,selectedSurfaces = []}) => {

    // Determine upper or lower jaw
    const jaww = [1, 2, 5, 6].includes(
        Math.floor(Number(toothNumber) / 10)
    ) ? "upper" : "lower";


    // Surface configuration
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


    // Find selected surface
    const getSelectedSurface = (surfaceId) => {

        return selectedSurfaces.find(
            item =>
                Number(item.surface_id) === Number(surfaceId)
        );

    };


    // Get surface color
    const getSurfaceColor = (surfaceId) => {

        const selected = getSelectedSurface(surfaceId);

        if (!selected) {
            return "#FFFFFF";
        }

        return (
            selected.color_code ??
            selected.procedure?.color_code ??
            selected.condition?.color_code ??
            selected.surface_condition?.color_code ??
            "#FFFFFF"
        );

    };


    return (

        <div className="container scale-50 md:scale-[0.85] lg:scale-[0.70]">

            <svg
                className="shapes"
                viewBox="0 0 300 300"
                xmlns="http://www.w3.org/2000/svg"
            >

                {areas.map((area) => (

                    <polygon
                        key={area.id}
                        points={area.points}
                        fill={getSurfaceColor(area.id)}
                        stroke="black"
                        strokeWidth="1"
                        onClick={() => onSelect?.(area.name)}
                        style={{
                            cursor: "pointer",
                            transition: "fill 0.2s ease"
                        }}
                    />

                ))}

            </svg>

            <div className="content top-content"></div>
            <div className="content left-content"></div>
            <div className="content right-content"></div>
            <div className="content bottom-content"></div>

        </div>

    );

};

export default _FourSurface;
