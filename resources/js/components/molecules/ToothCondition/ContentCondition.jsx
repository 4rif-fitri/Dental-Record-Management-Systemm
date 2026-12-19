
import React from "react";

const ContentCondition = ({
                              condition,
                              index,
                              handleDelete,
                              handleEdit,
                          }) => {
    const isLocked = condition.is_locked === true;

    return (
        <tr className="border-b border-black/20 transition hover:bg-[#f1f0f5]">

            <td className="px-5 py-4 font-semibold text-gray-600">
                {index + 1}
            </td>

            <td className="px-5 py-4">
                <div
                    className="h-9 w-9 border border-black shadow-[2px_2px_0px_#000]"
                    style={{
                        backgroundColor: condition.color_code,
                    }}
                    title={condition.color_code}
                />
            </td>

            <td className="px-5 py-4">
                <span className="font-bold text-black">
                    {condition.condition_name}
                </span>

                {isLocked && (
                    <span className="ml-2 border border-black bg-gray-200 px-2 py-1 text-[10px] font-bold">
                        TREATMENT
                    </span>
                )}
            </td>

            <td className="px-5 py-4">
                <span className="border border-black bg-[#f1f0f5] px-2.5 py-1 text-xs font-bold text-black">
                    {condition.condition_code}
                </span>
            </td>

            <td className="px-5 py-4">
                <span className="font-mono text-xs font-semibold text-gray-700">
                    {condition.color_code}
                </span>
            </td>

            <td className="px-5 py-4">
                <div className="flex justify-center gap-2">

                    <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleEdit(condition)}
                        title={
                            isLocked
                                ? "This condition is associated with a Treatment."
                                : "Edit condition"
                        }
                        className="border border-black bg-[#c5f36a] px-3 py-1.5 text-xs font-bold text-black shadow-[2px_2px_0px_#000] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleDelete(condition)}
                        title={
                            isLocked
                                ? "This condition is associated with a Treatment."
                                : "Delete condition"
                        }
                        className="border border-black bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#000] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                    >
                        Delete
                    </button>

                </div>
            </td>

        </tr>
    );
};

export default ContentCondition;
