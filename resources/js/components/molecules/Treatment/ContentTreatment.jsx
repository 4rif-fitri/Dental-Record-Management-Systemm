
import React from "react";

const ContentTreatment = ({
                              index,
                              procedure,
                              handleEdit,
                              handleDelete
                          }) => {
    return (
        <tr className="border-b border-black/20 transition hover:bg-[#f1f0f5]">

            {/* NUMBER */}
            <td className="px-5 py-4 font-semibold text-gray-600">
                {index + 1}
            </td>

            {/* COLOR */}
            <td className="px-5 py-4">
                <div className="flex items-center gap-2">
                    <div
                        className="h-9 w-9 border border-black shadow-[2px_2px_0px_#000]"
                        style={{
                            backgroundColor: procedure.color_code || "#3B82F6"
                        }}
                    />
                </div>
            </td>

            {/* PROCEDURE CODE */}
            <td className="px-5 py-4">
                <span className="font-mono text-xs font-bold text-gray-700">
                    {procedure.procedure_code}
                </span>
            </td>

            {/* PROCEDURE NAME */}
            <td className="px-5 py-4">
                <span className="font-bold text-black">
                    {procedure.procedure_name}
                </span>
            </td>

            {/* TYPE */}
            <td className="px-5 py-4">
                <span className="border border-black bg-[#f1f0f5] px-2.5 py-1 text-xs font-bold text-black">
                    {procedure.procedure_type}
                </span>
            </td>

            {/* FEE */}
            <td className="px-5 py-4">
                <span className="font-bold text-black">
                    RM {Number(procedure.fee ?? 0).toFixed(2)}
                </span>
            </td>

            {/* ACTIONS */}
            <td className="px-5 py-4">
                <div className="flex justify-center gap-2">

                    <button
                        type="button"
                        onClick={() => handleEdit(procedure)}
                        className="border border-black bg-[#c5f36a] px-3 py-1.5 text-xs font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => handleDelete(procedure)}
                        className="border border-black bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        Delete
                    </button>

                </div>
            </td>

        </tr>
    );
};

export default ContentTreatment;
