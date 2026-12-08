
import React from "react";
import PageTitle from "@/components/atom/PageTitle.jsx";

const PenandaWarna = ({ conditions = [], treatment = [], type = "condition" }) => {
    const data = type === "condition" ? conditions : treatment;

    const label = type === "condition" ? "Tooth Condition" : "Tooth Treatment";

    const ColorCodeTooth = ({ color, label }) => (
        <div className="flex items-center gap-2">
            <span
                className="w-5 h-5 border border-gray-400 shrink-0"
                style={{ backgroundColor: color || "#FFFFFF" }}
            />
            <p className="text-sm">{label}</p>
        </div>
    );

    return (
        <div className="space-y-3">
            <PageTitle title={label} />

            <div className="flex flex-wrap gap-x-5 gap-y-3">
                {data.map((item) => (
                    <ColorCodeTooth
                        key={item.id}
                        label={
                            type === "condition"
                                ? item.condition_name
                                : item.procedure_name
                        }
                        color={item.color_code}
                    />
                ))}
            </div>
        </div>
    );
};

export default PenandaWarna;
