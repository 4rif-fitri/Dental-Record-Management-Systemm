
import React from "react";

const PageTitle = ({ title }) => {
    return (
        <div className="mb-4 flex justify-between gap-2 border-b-2 border-black pb-3">
            <h1 className="text-3xl font-black tracking-tight text-black sm:text-3xl">
                {title}
            </h1>
        </div>
    );
};

export default PageTitle;
