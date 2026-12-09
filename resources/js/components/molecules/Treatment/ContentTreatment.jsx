
import React from "react";

const ContentTreatment = ({
                              index,
                              procedure,
                              handleEdit,
                              handleDelete
                          }) => {

    return (

        <tr className="transition hover:bg-gray-50">

            {/* NUMBER */}
            <td className="px-5 py-4 text-gray-500">
                {index + 1}
            </td>

            {/* PROCEDURE CODE */}
            <td className="px-5 py-4">

                <span className="font-mono text-xs font-medium text-gray-600">
                    {procedure.procedure_code}
                </span>

            </td>

            {/* PROCEDURE NAME */}
            <td className="px-5 py-4">

                <span className="font-medium text-gray-800">
                    {procedure.procedure_name}
                </span>

            </td>


            {/* TYPE */}
            <td className="px-5 py-4">

                <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {procedure.procedure_type}
                </span>

            </td>

            {/* COLOR */}
            <td className="px-5 py-4">

                <div className="flex items-center gap-2">

                    <div
                        className="h-9 w-9 rounded-lg border border-gray-200 shadow-sm"
                        style={{
                            backgroundColor: procedure.color_code || "#3B82F6"
                        }}
                    />

                    <div className="flex flex-col">

                        <span className="text-xs font-medium text-gray-700">
                            {procedure.color || "Blue"}
                        </span>

                        <span className="font-mono text-[10px] text-gray-400">
                            {procedure.color_code || "#3B82F6"}
                        </span>

                    </div>

                </div>

            </td>

            {/* ACTIONS */}
            <td className="px-5 py-4">

                <div className="flex justify-center gap-2">

                    <button
                        type="button"
                        onClick={() => handleEdit(procedure)}
                        className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 transition hover:bg-blue-100"
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => handleDelete(procedure)}
                        className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100"
                    >
                        Delete
                    </button>

                </div>

            </td>

        </tr>

    );

};

export default ContentTreatment;
