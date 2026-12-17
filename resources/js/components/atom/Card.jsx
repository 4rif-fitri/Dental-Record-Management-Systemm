
import React from "react";

const StatisticCard = ({ title, number }) => {
    return (
        <div className="border border-black bg-white p-5 text-black shadow-[3px_3px_0px_#000]">
            <p className="text-sm font-bold text-gray-500">
                {title}
            </p>

            <h2 className="mt-2 text-3xl font-black">
                {number}
            </h2>
        </div>
    );
};

export default StatisticCard;
