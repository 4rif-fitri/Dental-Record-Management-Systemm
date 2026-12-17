
import React from "react";

const LoadingPage = () => {
    return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f1f0f5]">

            <div className="h-14 w-14 animate-spin rounded-full border-4 border-black/10 border-t-black"></div>

            <h2 className="mt-5 text-lg font-black text-black">
                Loading Examination
            </h2>

            <p className="mt-2 text-sm font-medium text-gray-600">
                Please wait while we prepare patient information...
            </p>

        </div>
    );
};

export default LoadingPage;
