import React from "react";

const SummaryCard = ({title,value,description,icon: Icon,}) => {

    return (
        <div className="border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
            <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-gray-600">
                    {title}
                </p>

                <Icon size={21} />
            </div>

            <h2 className="text-3xl font-black">
                {value}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
                {description}
            </p>
        </div>
    )
}
export default SummaryCard
