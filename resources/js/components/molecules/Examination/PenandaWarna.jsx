
import React from "react";
import PageTitle from "@/components/atom/PageTitle.jsx";

const PenandaWarna = ({
                          conditions = [],
                          treatment = [],
                          type = "condition"
                      }) => {

    const data = type === "condition" ? conditions : treatment;

    const label =
        type === "condition"
            ? "Tooth Condition"
            : "Tooth Treatment";

    const ColorCodeTooth = ({ color, label }) => (
        <div className="flex items-center gap-2">
            <span
                className="h-5 w-5 shrink-0 border border-black"
                style={{
                    backgroundColor: color || "#FFFFFF"
                }}
            />

            <p className="text-sm font-semibold text-black">
                {label}
            </p>
        </div>
    );

    return (
        <div className="space-y-3 border border-black bg-white p-3 text-black shadow-[2px_2px_0px_#000]">

            <div className="border-b border-black pb-3">
                <PageTitle title={label} />
            </div>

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
