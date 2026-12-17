
import React from "react";

const NoTreamentsFound = () => {
    return (
        <tr>
            <td colSpan="5" className="py-16 text-center">
                <p className="font-bold text-black">
                    No treatments found
                </p>

                <p className="mt-1 text-xs font-medium text-gray-500">
                    Add a new treatment or try another search.
                </p>
            </td>
        </tr>
    );
};

export default NoTreamentsFound;
