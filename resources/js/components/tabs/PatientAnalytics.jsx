
import React, { useMemo, useState } from "react";
import SummaryAnalytics from "@/components/tabs/SummaryAnalytics.jsx";
import ToothAnalytics from "@/components/tabs/ToothAnalytics.jsx";

// =====================================
// TOOTH NUMBERS
// =====================================

const UPPER_PERMANENT = [
    18, 17, 16, 15, 14, 13, 12, 11,
    21, 22, 23, 24, 25, 26, 27, 28,
];

const LOWER_PERMANENT = [
    48, 47, 46, 45, 44, 43, 42, 41,
    31, 32, 33, 34, 35, 36, 37, 38,
];

const UPPER_PRIMARY = [
    55, 54, 53, 52, 51,
    61, 62, 63, 64, 65,
];

const LOWER_PRIMARY = [
    85, 84, 83, 82, 81,
    71, 72, 73, 74, 75,
];

// =====================================
// PATIENT ANALYTICS
// =====================================

const PatientAnalytics = ({
                              toothFinding = [],
                              conditions = [],
                              treatment = [],
                              tooth = [],
                              activeAnalyticsTab = "summary",
                          }) => {
    // TOOTH DENTITION TABS
    const [activeDentition, setActiveDentition] =
        useState("permanent");

    // =====================================
    // GET CONDITION NAME
    // =====================================

    const getConditionName = (finding) => {
        const condition = conditions.find(
            (item) =>
                Number(item.id) === Number(finding.condition_id)
        );

        return (
            condition?.score_name ||
            condition?.condition_name ||
            condition?.name ||
            `Condition #${finding.condition_id}`
        );
    };

    // =====================================
    // GET PROCEDURE NAME
    // =====================================

    const getProcedureName = (finding) => {
        const procedure = treatment.find(
            (item) =>
                Number(item.id) === Number(finding.procedure_id)
        );

        return (
            procedure?.procedure_name ||
            procedure?.condition_name ||
            procedure?.procedure_description ||
            procedure?.procedure_code ||
            procedure?.name ||
            `Procedure #${finding.procedure_id}`
        );
    };

    // =====================================
    // GET TOOTH NUMBER
    // =====================================

    const getToothNumber = (finding) => {
        const selectedTooth = tooth.find(
            (item) =>
                Number(item.id) === Number(finding.tooth_id)
        );

        return (
            selectedTooth?.tooth_number ||
            `Tooth #${finding.tooth_id}`
        );
    };

    // =====================================
    // CONDITION RECORDS
    // =====================================

    const conditionRecords = useMemo(
        () =>
            toothFinding.filter(
                (item) => item.type === "Condition"
            ),
        [toothFinding]
    );

    // =====================================
    // TREATMENT RECORDS
    // =====================================

    const treatmentRecords = useMemo(
        () =>
            toothFinding.filter(
                (item) => item.type === "Treatment"
            ),
        [toothFinding]
    );

    // =====================================
    // TREATMENT STATUS
    // =====================================

    const completedTreatments = treatmentRecords.filter(
        (item) => item.status === "Completed"
    ).length;

    const inProgressTreatments = treatmentRecords.filter(
        (item) => item.status === "In Progress"
    ).length;

    const planningTreatments = treatmentRecords.filter(
        (item) => item.status === "Planning"
    ).length;

    // =====================================
    // AFFECTED TEETH
    // =====================================

    const affectedTeeth = new Set(
        toothFinding.map(
            (item) => Number(item.tooth_id)
        )
    );

    // =====================================
    // GET TOOTH COUNTS
    // =====================================

    const getToothCounts = (toothId) => {
        const findings = toothFinding.filter(
            (item) =>
                Number(item.tooth_id) === Number(toothId)
        );

        return {
            condition: findings.filter(
                (item) => item.type === "Condition"
            ).length,

            treatment: findings.filter(
                (item) => item.type === "Treatment"
            ).length,
        };
    };

    // =====================================
    // GET TEETH BY NUMBERS
    // =====================================

    const getTeethByNumbers = (numbers) => {
        return numbers
            .map((number) =>
                tooth.find(
                    (item) =>
                        Number(item.tooth_number) === Number(number)
                )
            )
            .filter(Boolean);
    };

    // =====================================
    // PERMANENT AND PRIMARY TEETH
    // =====================================

    const upperPermanent = useMemo(
        () => getTeethByNumbers(UPPER_PERMANENT),
        [tooth]
    );

    const lowerPermanent = useMemo(
        () => getTeethByNumbers(LOWER_PERMANENT),
        [tooth]
    );

    const upperPrimary = useMemo(
        () => getTeethByNumbers(UPPER_PRIMARY),
        [tooth]
    );

    const lowerPrimary = useMemo(
        () => getTeethByNumbers(LOWER_PRIMARY),
        [tooth]
    );

    // =====================================
    // CREATE TOOTH CHART DATA
    // =====================================

    const createToothChartData = (toothList) => {
        return toothList.map((toothItem) => {
            const counts = getToothCounts(toothItem.id);

            return {
                tooth: String(toothItem.tooth_number),
                condition: counts.condition,
                treatment: counts.treatment,
            };
        });
    };

    // =====================================
    // TOOTH CHART DATA
    // =====================================

    const upperPermanentChart = useMemo(
        () => createToothChartData(upperPermanent),
        [upperPermanent, toothFinding]
    );

    const lowerPermanentChart = useMemo(
        () => createToothChartData(lowerPermanent),
        [lowerPermanent, toothFinding]
    );

    const upperPrimaryChart = useMemo(
        () => createToothChartData(upperPrimary),
        [upperPrimary, toothFinding]
    );

    const lowerPrimaryChart = useMemo(
        () => createToothChartData(lowerPrimary),
        [lowerPrimary, toothFinding]
    );

    // =====================================
    // CONDITION DISTRIBUTION
    // =====================================

    const conditionDistribution = useMemo(() => {
        const counts = {};

        conditionRecords.forEach((item) => {
            const name = getConditionName(item);

            counts[name] = (counts[name] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, count]) => ({
                name,
                count,
            }))
            .sort((a, b) => b.count - a.count);
    }, [conditionRecords, conditions]);

    // =====================================
    // TREATMENT DISTRIBUTION
    // =====================================

    const treatmentDistribution = useMemo(() => {
        const counts = {};

        treatmentRecords.forEach((item) => {
            const name = getProcedureName(item);

            counts[name] = (counts[name] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, count]) => ({
                name,
                count,
            }))
            .sort((a, b) => b.count - a.count);
    }, [treatmentRecords, treatment]);

    // =====================================
    // TREATMENT STATUS DISTRIBUTION
    // =====================================

    const treatmentStatus = [
        {
            name: "Completed",
            value: completedTreatments,
        },
        {
            name: "In Progress",
            value: inProgressTreatments,
        },
        {
            name: "Planning",
            value: planningTreatments,
        },
    ].filter((item) => item.value > 0);

    // =====================================
    // TOOTH DISTRIBUTION
    // =====================================

    const toothDistribution = useMemo(() => {
        const counts = {};

        toothFinding.forEach((item) => {
            const toothNumber = getToothNumber(item);

            counts[toothNumber] =
                (counts[toothNumber] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, count]) => ({
                name,
                count,
            }))
            .sort((a, b) => b.count - a.count);
    }, [toothFinding, tooth]);

    // =====================================
    // YEARLY TREND
    // =====================================

    const yearlyTrend = useMemo(() => {
        const years = {};

        toothFinding.forEach((item) => {
            if (!item.created_at) return;

            const parsedDate = new Date(item.created_at);

            if (Number.isNaN(parsedDate.getTime())) return;

            const year = String(parsedDate.getFullYear());

            if (!years[year]) {
                years[year] = {
                    year,
                    condition: 0,
                    treatment: 0,
                };
            }

            if (item.type === "Condition") {
                years[year].condition += 1;
            }

            if (item.type === "Treatment") {
                years[year].treatment += 1;
            }
        });

        return Object.values(years).sort(
            (a, b) => Number(a.year) - Number(b.year)
        );
    }, [toothFinding]);

    // =====================================
    // RETURN
    // =====================================

    return (
        <div className="space-y-6">

            {/* SUMMARY */}
            {activeAnalyticsTab === "summary" && (
                <SummaryAnalytics
                    conditionRecords={conditionRecords}
                    treatmentRecords={treatmentRecords}
                    affectedTeeth={affectedTeeth}
                    completedTreatments={completedTreatments}
                    conditionDistribution={conditionDistribution}
                    treatmentDistribution={treatmentDistribution}
                    treatmentStatus={treatmentStatus}
                    toothDistribution={toothDistribution}
                    yearlyTrend={yearlyTrend}
                />
            )}

            {/* TOOTH SUMMARY */}
            {activeAnalyticsTab === "tooth" && (
                <ToothAnalytics
                    activeDentition={activeDentition}
                    setActiveDentition={setActiveDentition}
                    upperPermanentChart={upperPermanentChart}
                    lowerPermanent={lowerPermanent}
                    upperPrimaryChart={upperPrimaryChart}
                    upperPrimary={upperPrimary}
                    lowerPrimary={lowerPrimary}
                    lowerPrimaryChart={lowerPrimaryChart}
                    lowerPermanentChart={lowerPermanentChart}
                    upperPermanent={upperPermanent}
                    filteredFindings={toothFinding}
                    getToothCounts={getToothCounts}
                />
            )}

        </div>
    );
};

export default PatientAnalytics;
