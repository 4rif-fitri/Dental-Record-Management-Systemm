
import React, { useMemo } from "react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";

import {
    Activity,
    Stethoscope,
    CalendarDays,
    HeartPulse,
    TrendingUp,
    AlertCircle,
} from "lucide-react";

const COLORS = [
    "#c5f36a",
    "#60a5fa",
    "#f59e0b",
    "#f87171",
    "#a78bfa",
    "#2dd4bf",
];

const PatientAnalytics = ({
                              toothFinding = [],
                              conditions = [],
                              treatment = [],
                              tooth = [],
                              selectedYear = "all",
                              setSelectedYear,
                          }) => {
    // ----------------------------------------
    // HELPER FUNCTIONS
    // ----------------------------------------

    const getYear = (date) => {
        if (!date) return null;

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return null;
        }

        return String(parsedDate.getFullYear());
    };

    const getConditionName = (finding) => {
        const condition = conditions.find(
            (item) =>
                String(item.id) === String(finding.condition_id)
        );

        return (
            condition?.score_name ||
            condition?.condition_name ||
            condition?.name ||
            `Condition #${finding.condition_id}`
        );
    };

    const getProcedureName = (finding) => {
        const procedure = treatment.find(
            (item) =>
                String(item.id) === String(finding.procedure_id)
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

    const getToothNumber = (finding) => {
        const selectedTooth = tooth.find(
            (item) =>
                String(item.id) === String(finding.tooth_id)
        );

        return (
            selectedTooth?.tooth_number ||
            `Tooth #${finding.tooth_id}`
        );
    };

    // ----------------------------------------
    // AVAILABLE YEARS
    // ----------------------------------------

    const availableYears = useMemo(() => {
        return [
            ...new Set(
                toothFinding
                    .map((item) => getYear(item.created_at))
                    .filter(Boolean)
            ),
        ].sort((a, b) => Number(b) - Number(a));
    }, [toothFinding]);

    // ----------------------------------------
    // FILTER DATA BY YEAR
    // ----------------------------------------

    const filteredFindings = useMemo(() => {
        return toothFinding.filter((item) => {
            if (
                selectedYear !== "all" &&
                getYear(item.created_at) !== selectedYear
            ) {
                return false;
            }

            return true;
        });
    }, [toothFinding, selectedYear]);

    const conditionRecords = filteredFindings.filter(
        (item) => item.type === "Condition"
    );

    const treatmentRecords = filteredFindings.filter(
        (item) => item.type === "Treatment"
    );

    // ----------------------------------------
    // SUMMARY
    // ----------------------------------------

    const affectedTeeth = new Set(
        filteredFindings.map((item) => item.tooth_id)
    );

    const completedTreatments = treatmentRecords.filter(
        (item) => item.status === "Completed"
    ).length;

    const inProgressTreatments = treatmentRecords.filter(
        (item) => item.status === "In Progress"
    ).length;

    const planningTreatments = treatmentRecords.filter(
        (item) => item.status === "Planning"
    ).length;

    // ----------------------------------------
    // CONDITION DISTRIBUTION
    // ----------------------------------------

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

    // ----------------------------------------
    // TREATMENT DISTRIBUTION
    // ----------------------------------------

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

    // ----------------------------------------
    // TREATMENT STATUS
    // ----------------------------------------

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

    // ----------------------------------------
    // MOST AFFECTED TEETH
    // ----------------------------------------

    const toothDistribution = useMemo(() => {
        const counts = {};

        filteredFindings.forEach((item) => {
            const toothNumber = getToothNumber(item);

            counts[toothNumber] = (counts[toothNumber] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, count]) => ({
                name,
                count,
            }))
            .sort((a, b) => b.count - a.count);
    }, [filteredFindings, tooth]);

    // ----------------------------------------
    // YEARLY TREND
    // ----------------------------------------

    const yearlyTrend = useMemo(() => {
        const years = {};

        toothFinding.forEach((item) => {
            const year = getYear(item.created_at);

            if (!year) return;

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

    // ----------------------------------------
    // DENTAL HISTORY
    // ----------------------------------------

    const dentalHistory = [...filteredFindings].sort(
        (a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
    );

    const getHistoryTitle = (finding) => {
        if (finding.type === "Condition") {
            return getConditionName(finding);
        }

        if (finding.type === "Treatment") {
            return getProcedureName(finding);
        }

        return "Dental Finding";
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // ----------------------------------------
    // REUSABLE CARD
    // ----------------------------------------

    const SummaryCard = ({
                             title,
                             value,
                             description,
                             icon: Icon,
                         }) => (
        <div className="border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
            <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-gray-600">
                    {title}
                </p>

                <Icon size={21} />
            </div>

            <h2 className="text-3xl font-black">
                {value}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
                {description}
            </p>
        </div>
    );

    const ChartCard = ({ title, children }) => (
        <div className="min-w-0 border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
            <h3 className="mb-5 text-base font-black">
                {title}
            </h3>

            {children}
        </div>
    );

    const EmptyChart = () => (
        <div className="flex h-[260px] flex-col items-center justify-center text-gray-400">
            <AlertCircle size={32} />

            <p className="mt-2 text-sm font-semibold">
                No data available
            </p>
        </div>
    );

    return (
        <div className="space-y-6">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-xl font-black">
                        Patient Dental Analytics
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Dental health analysis and treatment history.
                    </p>
                </div>

                <select
                    value={selectedYear}
                    onChange={(e) =>
                        setSelectedYear?.(e.target.value)
                    }
                    className="border-2 border-black bg-white px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_#000] outline-none"
                >
                    <option value="all">All Years</option>

                    {availableYears.map((year) => (
                        <option key={year} value={year}>
                            {year}
                        </option>
                    ))}
                </select>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <SummaryCard
                    title="Condition Records"
                    value={conditionRecords.length}
                    description="Total recorded conditions"
                    icon={Activity}
                />

                <SummaryCard
                    title="Treatment Records"
                    value={treatmentRecords.length}
                    description="Total treatment records"
                    icon={Stethoscope}
                />

                <SummaryCard
                    title="Affected Teeth"
                    value={affectedTeeth.size}
                    description="Unique teeth with findings"
                    icon={HeartPulse}
                />

                <SummaryCard
                    title="Completed Treatments"
                    value={completedTreatments}
                    description="Treatments marked completed"
                    icon={CalendarDays}
                />

            </div>

            {/* CONDITION AND TREATMENT */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                <ChartCard title="Condition Distribution">
                    {conditionDistribution.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart
                                data={conditionDistribution}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -20,
                                    bottom: 35,
                                }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />

                                <XAxis
                                    dataKey="name"
                                    angle={-25}
                                    textAnchor="end"
                                    interval={0}
                                    tick={{ fontSize: 11 }}
                                />

                                <YAxis allowDecimals={false} />

                                <Tooltip />

                                <Bar
                                    dataKey="count"
                                    name="Records"
                                    fill="#c5f36a"
                                    stroke="#000"
                                    strokeWidth={1}
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart />
                    )}
                </ChartCard>

                <ChartCard title="Treatment Distribution">
                    {treatmentDistribution.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart
                                data={treatmentDistribution}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -20,
                                    bottom: 35,
                                }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />

                                <XAxis
                                    dataKey="name"
                                    angle={-25}
                                    textAnchor="end"
                                    interval={0}
                                    tick={{ fontSize: 11 }}
                                />

                                <YAxis allowDecimals={false} />

                                <Tooltip />

                                <Bar
                                    dataKey="count"
                                    name="Records"
                                    fill="#60a5fa"
                                    stroke="#000"
                                    strokeWidth={1}
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart />
                    )}
                </ChartCard>

            </div>

            {/* STATUS AND AFFECTED TEETH */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                <ChartCard title="Treatment Status">
                    {treatmentStatus.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={treatmentStatus}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="45%"
                                    outerRadius={95}
                                    label
                                >
                                    {treatmentStatus.map((item, index) => (
                                        <Cell
                                            key={item.name}
                                            fill={COLORS[index % COLORS.length]}
                                            stroke="#000"
                                        />
                                    ))}
                                </Pie>

                                <Tooltip />

                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart />
                    )}
                </ChartCard>

                <ChartCard title="Most Affected Teeth">
                    {toothDistribution.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart
                                data={toothDistribution.slice(0, 10)}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -20,
                                    bottom: 5,
                                }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />

                                <XAxis dataKey="name" />

                                <YAxis allowDecimals={false} />

                                <Tooltip />

                                <Bar
                                    dataKey="count"
                                    name="Findings"
                                    fill="#f59e0b"
                                    stroke="#000"
                                    strokeWidth={1}
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart />
                    )}
                </ChartCard>

            </div>

            {/* YEARLY TREND */}
            <ChartCard title="Dental Health Trend">
                {yearlyTrend.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart
                            data={yearlyTrend}
                            margin={{
                                top: 10,
                                right: 20,
                                left: 0,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" />

                            <XAxis dataKey="year" />

                            <YAxis allowDecimals={false} />

                            <Tooltip />

                            <Legend />

                            <Line
                                type="monotone"
                                dataKey="condition"
                                name="Condition"
                                stroke="#f87171"
                                strokeWidth={3}
                                activeDot={{ r: 7 }}
                            />

                            <Line
                                type="monotone"
                                dataKey="treatment"
                                name="Treatment"
                                stroke="#60a5fa"
                                strokeWidth={3}
                                activeDot={{ r: 7 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <EmptyChart />
                )}
            </ChartCard>

        </div>
    );
};

export default PatientAnalytics;
