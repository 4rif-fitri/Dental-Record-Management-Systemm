
import React, { useEffect, useState } from "react";
import { route } from "ziggy-js";
import api from "@/lib/axios.js";

const Report = ({ patientDetails = {} }) => {

    // =====================================
    // STATE
    // =====================================

    const [reportPatient, setReportPatient] = useState(patientDetails);

    const [toothFinding, setToothFinding] = useState([]);
    const [conditions, setConditions] = useState([]);
    const [treatments, setTreatments] = useState([]);

    const [selectedYear, setSelectedYear] = useState("all");

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // =====================================
    // FETCH DENTAL REPORT API
    // =====================================

    const fetchDentalReport = async () => {

        if (!patientDetails?.id) return;

        try {
            setIsLoading(true);
            setError("");

            const response = await api.get(
                route("getDentalReportByPatientId", {
                    id: patientDetails.id,
                })
            );



            // API response:
            // {
            //   status: 200,
            //   message: "...",
            //   data: {
            //      patient: {},
            //      findings: [],
            //      conditions: [],
            //      treatments: []
            //   }
            // }

            const reportData = response.data;

            setReportPatient(
                reportData?.patient ?? patientDetails
            );

            setToothFinding(
                reportData?.findings ?? []
            );

            setConditions(
                reportData?.conditions ?? []
            );

            setTreatments(
                reportData?.treatments ?? []
            );

        } catch (error) {

            console.error(
                "Error fetching dental report:",
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                "Failed to load dental report."
            );

        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDentalReport();
    }, [patientDetails?.id]);

    // =====================================
    // AVAILABLE YEARS
    // =====================================

    const availableYears = [
        ...new Set(
            toothFinding
                .map(item => {
                    if (!item.created_at) return null;

                    return new Date(item.created_at)
                        .getFullYear()
                        .toString();
                })
                .filter(Boolean)
        ),
    ].sort((a, b) => Number(b) - Number(a));

    // =====================================
    // FILTER BY YEAR
    // =====================================

    const isSelectedYear = (finding) => {

        if (selectedYear === "all") {
            return true;
        }

        if (!finding.created_at) {
            return false;
        }

        return (
            new Date(finding.created_at)
                .getFullYear()
                .toString() === selectedYear
        );
    };

    // Filter all original findings
    const filteredToothFinding = toothFinding.filter(
        isSelectedYear
    );

    // Filter clinical findings
    // Includes:
    // 1. Manually recorded Condition
    // 2. Treatment -> Procedure -> Condition
    const filteredConditions = conditions.filter(
        isSelectedYear
    );

    // Filter treatment plans
    const filteredTreatments = treatments.filter(
        isSelectedYear
    );

    // =====================================
    // CONDITION HELPERS
    // =====================================

    const getCondition = (finding) => {

        if (finding?.type === "Treatment") {
            return finding?.procedure?.condition;
        }

        return finding?.condition;
    };

    const getRecordedBy = (finding) => {

        if (finding?.type === "Treatment") {
            return "Auto (Treatment)";
        }

        return "Doctor";
    };

    // =====================================
    // TOOTH DETAILS
    // =====================================

    const getToothDetails = (finding) => {

        const tooth = finding?.tooth;

        if (!tooth) {
            return {
                name: "-",
                jaw: "-",
                quadrant: "-",
            };
        }

        const number = Number(tooth.tooth_number);

        const quadrantNumber = Math.floor(number / 10);
        const position = number % 10;

        const quadrantMap = {
            1: {
                jaw: "Upper",
                side: "Right",
                quadrant: "Upper Right",
            },
            2: {
                jaw: "Upper",
                side: "Left",
                quadrant: "Upper Left",
            },
            3: {
                jaw: "Lower",
                side: "Left",
                quadrant: "Lower Left",
            },
            4: {
                jaw: "Lower",
                side: "Right",
                quadrant: "Lower Right",
            },
        };

        const positionMap = {
            1: "Central Incisor",
            2: "Lateral Incisor",
            3: "Canine",
            4: "First Premolar",
            5: "Second Premolar",
            6: "First Molar",
            7: "Second Molar",
            8: "Third Molar",
        };

        const details = quadrantMap[quadrantNumber];

        if (!details || !positionMap[position]) {
            return {
                name: tooth.tooth_name || "-",
                jaw: tooth.jaw || "-",
                quadrant: tooth.quadrant || "-",
            };
        }

        return {
            name: `${details.jaw} ${details.side} ${positionMap[position]}`,
            jaw: details.jaw,
            quadrant: details.quadrant,
        };
    };

    // =====================================
    // SURFACE
    // =====================================

    const getSurfaces = (finding) => {

        if (!finding?.surfaces?.length) {
            return "-";
        }

        return finding.surfaces
            .map(item =>
                item.surface?.surface_code ||
                item.surface?.surface_name ||
                "-"
            )
            .join(", ");
    };

    // =====================================
    // DATE
    // =====================================

    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-MY", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // =====================================
    // TOTAL FEE
    // =====================================

    const totalFee = filteredTreatments.reduce(
        (total, finding) => {
            return total + Number(
                finding.procedure?.fee ?? 0
            );
        },
        0
    );

    // =====================================
    // PRINT
    // =====================================

    const handlePrint = () => {
        window.print();
    };

    // =====================================
    // LOADING
    // =====================================

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-12">

                <span className="loading loading-spinner loading-md"></span>

                <span className="ml-3 text-sm text-gray-500">
                    Loading dental report...
                </span>

            </div>
        );
    }

    // =====================================
    // ERROR
    // =====================================

    if (error) {
        return (
            <div className="w-full p-4 rounded-lg border border-red-200 bg-red-50 text-red-600">

                <p className="font-medium">
                    Unable to load dental report
                </p>

                <p className="text-sm mt-1">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={fetchDentalReport}
                    className="mt-3 px-4 py-2 bg-black text-white rounded-lg text-sm"
                >
                    Try Again
                </button>

            </div>
        );
    }

    // =====================================
    // RENDER
    // =====================================

    return (
        <div className="w-full">


            {/* HEADER ACTION */}
            <div className="no-print mb-5 space-y-3">

                {/* YEAR FILTER - ABOVE TITLE */}
                <div className="no-print mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                    <label
                        htmlFor="examination-year"
                        className="text-sm font-bold"
                    >
                        Filter Records by Year
                    </label>

                    <select
                        id="examination-year"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="w-full border border-black bg-white px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] outline-none focus:bg-[#f1f0f5] sm:w-48"
                    >
                        <option value="all">All Years</option>

                        {availableYears.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>

                </div>

                {/* REPORT TITLE */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">
                            Dental Clinical Report
                        </h2>

                        <p className="text-sm text-gray-500">
                            Clinical Examination & Treatment Plan
                        </p>
                    </div>

                    <div className="flex gap-2">

                        <button
                            type="button"
                            onClick={fetchDentalReport}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                        >
                            Refresh
                        </button>

                        <button
                            type="button"
                            onClick={handlePrint}
                            className="px-4 py-2 bg-black text-white rounded-lg text-sm hover:bg-gray-800"
                        >
                            Print / Save PDF
                        </button>

                    </div>

                </div>

            </div>

            {/* =====================================
                REPORT
            ===================================== */}

            <div
                id="dental-report"
                className="w-full bg-white border border-gray-200 rounded-lg p-5 sm:p-8"
            >

                {/* REPORT HEADER */}

                <div className="text-center pb-5 mb-6">

                    <h1 className="text-xl font-bold text-gray-900">
                        Patient Dental Records
                    </h1>

                    <p className="mt-2 text-sm text-gray-600">
                        Reporting Period: {
                        selectedYear === "all"
                            ? "All Years"
                            : selectedYear
                    }
                    </p>

                </div>

                {/* =====================================
                    1. PATIENT INFORMATION
                ===================================== */}

                <section className="mb-7">

                    <h3 className="font-semibold text-gray-800 border-b pb-2 mb-3">
                        1. Patient Information
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-1 text-sm">

                        <div className="flex gap-2">
                            <p className="text-gray-500">
                                Patient Name:
                            </p>

                            <p className="font-medium text-gray-900">
                                {reportPatient?.name || "-"}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <p className="text-gray-500">
                                IC / Passport
                            </p>

                            <p className="font-medium text-gray-900">
                                {reportPatient?.ic_passport || "-"}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <p className="text-gray-500">
                                Gender
                            </p>

                            <p className="font-medium text-gray-900">
                                {reportPatient?.gender || "-"}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <p className="text-gray-500">
                                Report Date:
                            </p>

                            <p className="font-medium text-gray-900">
                                {formatDate(new Date())}
                            </p>
                        </div>

                    </div>

                </section>

                {/* =====================================
                    2. CLINICAL FINDINGS
                ===================================== */}

                <section className="mb-7">

                    <h3 className="font-semibold text-gray-800 border-b pb-2 mb-3">
                        2. Clinical Odontogram Diagnostic Findings
                    </h3>

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm border-collapse">

                            <thead>
                            <tr className="bg-gray-100 text-gray-700">

                                <th className="border px-3 py-2 text-left">
                                    Tooth No.
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Tooth Name
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Jaw
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Quadrant
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Condition
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Surface
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Description
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Recorded By
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Date
                                </th>

                            </tr>
                            </thead>

                            <tbody>

                            {filteredConditions.length > 0 ? (

                                filteredConditions.map((finding) => {

                                    const tooth = getToothDetails(finding);
                                    const condition = getCondition(finding);

                                    return (
                                        <tr key={finding.id}>

                                            <td className="border px-3 py-2">
                                                {finding.tooth?.tooth_number || "-"}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {tooth.name}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {tooth.jaw}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {tooth.quadrant}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {condition?.condition_name || "-"}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {getSurfaces(finding)}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {finding.finding_description || "-"}
                                            </td>

                                            <td className="border px-3 py-2 whitespace-nowrap">
                                                {getRecordedBy(finding)}
                                            </td>

                                            <td className="border px-3 py-2 whitespace-nowrap">
                                                {formatDate(finding.created_at)}
                                            </td>

                                        </tr>
                                    );

                                })

                            ) : (

                                <tr>
                                    <td
                                        colSpan="9"
                                        className="border px-3 py-5 text-center text-gray-500"
                                    >
                                        No clinical findings recorded.
                                    </td>
                                </tr>

                            )}

                            </tbody>

                        </table>

                    </div>

                </section>

                {/* =====================================
                    3. TREATMENT PLAN
                ===================================== */}

                <section className="mb-7">

                    <h3 className="font-semibold text-gray-800 border-b pb-2 mb-3">
                        3. Proposed Treatment Plan & Financial Estimation
                    </h3>

                    <div className="overflow-x-auto">

                        <table className="w-full text-sm border-collapse">

                            <thead>
                            <tr className="bg-gray-100 text-gray-700">

                                <th className="border px-3 py-2 text-left">
                                    Procedure Code
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Tooth No.
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Tooth Name
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Jaw
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Quadrant
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Procedure
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Surface
                                </th>

                                <th className="border px-3 py-2 text-left">
                                    Status
                                </th>

                                <th className="border px-3 py-2 text-right">
                                    Fee (RM)
                                </th>

                            </tr>
                            </thead>

                            <tbody>

                            {filteredTreatments.length > 0 ? (

                                filteredTreatments.map((finding) => {

                                    const tooth = getToothDetails(finding);

                                    return (
                                        <tr key={finding.id}>

                                            <td className="border px-3 py-2">
                                                {finding.procedure?.procedure_code || "-"}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {finding.tooth?.tooth_number || "-"}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {tooth.name}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {tooth.jaw}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {tooth.quadrant}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {finding.procedure?.procedure_name || "-"}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {getSurfaces(finding)}
                                            </td>

                                            <td className="border px-3 py-2">
                                                {finding.status || "-"}
                                            </td>

                                            <td className="border px-3 py-2 text-right whitespace-nowrap">
                                                {Number(
                                                    finding.procedure?.fee ?? 0
                                                ).toFixed(2)}
                                            </td>

                                        </tr>
                                    );

                                })

                            ) : (

                                <tr>
                                    <td
                                        colSpan="9"
                                        className="border px-3 py-5 text-center text-gray-500"
                                    >
                                        No treatment plan recorded.
                                    </td>
                                </tr>

                            )}

                            {/* TOTAL FEE */}

                            <tr className="bg-gray-100 font-semibold">

                                <td
                                    colSpan="8"
                                    className="border px-3 py-3 text-right"
                                >
                                    Total Estimated Fee (RM)
                                </td>

                                <td className="border px-3 py-3 text-right">
                                    {totalFee.toFixed(2)}
                                </td>

                            </tr>

                            </tbody>

                        </table>

                    </div>

                </section>

                {/* =====================================
                    4. CLINICAL SUMMARY
                ===================================== */}

                <section className="mb-10">

                    <h3 className="font-semibold text-gray-800 border-b pb-2 mb-3">
                        4. Clinical Summary
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">

                        <div className="border rounded-lg p-4">

                            <p className="text-gray-500">
                                Total Clinical Findings
                            </p>

                            <p className="text-2xl font-semibold text-gray-900">
                                {filteredConditions.length}
                            </p>

                        </div>

                        <div className="border rounded-lg p-4">

                            <p className="text-gray-500">
                                Total Treatment Procedures
                            </p>

                            <p className="text-2xl font-semibold text-gray-900">
                                {filteredTreatments.length}
                            </p>

                        </div>

                    </div>

                    <div className="mt-4 border rounded-lg p-4">

                        <p className="text-gray-500 text-sm">
                            Total Estimated Treatment Cost
                        </p>

                        <p className="text-xl font-semibold text-gray-900">
                            RM {totalFee.toFixed(2)}
                        </p>

                    </div>

                </section>

            </div>

            {/* =====================================
                PRINT CSS
            ===================================== */}

            <style>{`
                @page {
                    size: A4 portrait;
                    margin: 10mm;
                }

                @media print {
                    html,
                    body {
                        width: 210mm;
                        min-height: 297mm;
                    }

                    body * {
                        visibility: hidden;
                    }

                    #dental-report,
                    #dental-report * {
                        visibility: visible;
                    }

                    #dental-report {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 190mm;
                        min-height: 277mm;
                        margin: 0;
                        padding: 0;
                        border: none;
                        border-radius: 0;
                        box-shadow: none;
                        background: white;
                        font-size: 9px;
                    }

                    #dental-report h1 {
                        font-size: 17px;
                    }

                    #dental-report h2 {
                        font-size: 13px;
                    }

                    #dental-report h3 {
                        font-size: 11px;
                    }

                    #dental-report table {
                        width: 100%;
                        table-layout: auto;
                        border-collapse: collapse;
                        font-size: 8px;
                    }

                    #dental-report th,
                    #dental-report td {
                        padding: 5px 4px !important;
                        overflow-wrap: break-word;
                    }

                    #dental-report section {
                        break-inside: avoid;
                    }

                    #dental-report tr {
                        break-inside: avoid;
                    }

                    #dental-report .grid {
                        gap: 12px;
                    }

                    #dental-report .mb-7 {
                        margin-bottom: 15px;
                    }

                    #dental-report .p-5,
                    #dental-report .sm\\:p-8 {
                        padding: 0 !important;
                    }

                    .print\\:hidden {
                        display: none !important;
                    }
                }
            `}</style>

        </div>
    );
};

export default Report;
