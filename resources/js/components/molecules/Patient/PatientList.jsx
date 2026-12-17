
import React from "react";
import { Link } from "@inertiajs/react";

const PatientList = ({ datas = [], role }) => {
    return (
        datas.map((patient, index) => (
            <tr
                key={patient.id}
                className="border-b border-black bg-white transition hover:bg-[#f1f0f5]"
            >
                <td className="border-r border-black px-3 py-3 font-bold">
                    {index + 1}
                </td>

                <td className="border-r border-black px-3 py-3 font-semibold">
                    {patient.name}
                </td>

                <td className="border-r border-black px-3 py-3">
                    {patient.student_staff_id}
                </td>

                <td className="hidden border-r border-black px-3 py-3 md:table-cell">
                    {patient.ic_passport}
                </td>

                <td className="hidden border-r border-black px-3 py-3 md:table-cell">
                    {patient.role}
                </td>

                <td className="border-r border-black px-3 py-3">
                    {patient.phone_number}
                </td>

                {role === "Dentist" && (
                    <td className="px-3 py-3 text-center">
                        <Link
                            href={`/dentist-examination/${patient.id}`}
                            className="inline-block border border-black bg-[#c5f36a] px-5 py-1.5 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                        >
                            View
                        </Link>
                    </td>
                )}
            </tr>
        ))
    );
};

const NoPatientList = ({ role }) => {
    return (
        <tr>
            <td
                colSpan={role === "Dentist" ? 7 : 6}
                className="border border-black bg-white py-5 text-center font-semibold text-gray-500"
            >
                No patient found.
            </td>
        </tr>
    );
};

const PatientTable = ({ role = "Dentist", datas = [] }) => {
    return (
        <div className="overflow-x-auto border border-black bg-white text-black shadow-[2px_2px_0px_#000]">

            <table className="w-full min-w-[700px] border-collapse text-left text-sm">

                <thead className="bg-[#f1f0f5] text-black">
                <tr>
                    <th className="border border-black px-3 py-3 font-black">
                        ID
                    </th>

                    <th className="border border-black px-3 py-3 font-black">
                        Name
                    </th>

                    <th className="border border-black px-3 py-3 font-black">
                        Student/Staff ID
                    </th>

                    <th className="hidden border border-black px-3 py-3 font-black md:table-cell">
                        IC/Passport Number
                    </th>

                    <th className="hidden border border-black px-3 py-3 font-black md:table-cell">
                        Category
                    </th>

                    <th className="border border-black px-3 py-3 font-black">
                        Phone Number
                    </th>

                    {role === "Dentist" && (
                        <th className="border border-black px-3 py-3 text-center font-black">
                            Action
                        </th>
                    )}
                </tr>
                </thead>

                <tbody>
                {datas.length === 0 ? (
                    <NoPatientList role={role} />
                ) : (
                    <PatientList
                        datas={datas}
                        role={role}
                    />
                )}
                </tbody>

            </table>
        </div>
    );
};

export default PatientTable;
