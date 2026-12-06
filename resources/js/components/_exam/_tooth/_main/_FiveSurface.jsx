
import React from "react";
import "./InteractivePolygon.css";

const _FiveSurface = ({onSelect,toothNumber,jaw,selectedSurfaces = []}) => {

    const quadrant = Math.floor(
        Number(toothNumber) / 10
    );

    const jawType = jaw
        ? String(jaw).toLowerCase()
        : [1, 2, 5, 6].includes(quadrant) ? "upper" : "lower";

    const areas = [
        {
            id: 7,
            name: "Buccal",
            points: "0,0 300,0 195,150 105,150"
        },{
            id: 5,
            name: "Mesial",
            points: "0,0 150,170 0,300"
        },{
            id: 6,
            name: "Distal",
            points: "300,0 300,300 170,150"
        },{
            id: jawType === "upper" ? 1 : 3,
            name: jawType === "upper" ? "Palatal" : "Lingual",
            points: "0,300 300,300 195,180 105,180"
        }
    ];

    const getSelectedSurface = (surfaceId) => {

        return selectedSurfaces.find(
            item =>
                Number(item.surface_id) === Number(surfaceId)
        );

    };

    const getSurfaceColor = (surfaceId) => {

        const selected = getSelectedSurface(surfaceId);

        return (
            selected?.color_code ??
            selected?.procedure?.color_code ??
            selected?.condition?.color_code ??
            "#FFFFFF"
        );

    };

    const isSelected = (surfaceId) => {
        return Boolean(
            getSelectedSurface(surfaceId)
        );

    };


    return (

        <div className="container scale-50 md:scale-[0.85] lg:scale-[0.70]">

            <svg
                className="shapes"
                viewBox="0 0 300 300"
                xmlns="http://www.w3.org/2000/svg"
            >

                {/* Four outer surfaces */}
                {areas.map(area => (

                    <polygon
                        key={area.id}
                        points={area.points}
                        fill={getSurfaceColor(area.id)}
                        stroke="black"
                        strokeWidth="2"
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


            <div
                className="center"
                style={{
                    backgroundColor: getSurfaceColor(4),
                    cursor: "pointer",
                    transition: "background-color 0.2s ease"
                }}
                onClick={() => onSelect?.("Occlusal")}
            />

        </div>

    );

};

export default _FiveSurface;
