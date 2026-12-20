import React, { useMemo, useState } from "react";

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
    AlertCircle,
    GraduationCap,
} from "lucide-react";

import BoxFourSurfacee from "@/components/tooth/box/BoxFourSurfacee.jsx";
import BoxFiveSurfacee from "@/components/tooth/box/BoxFiveSurfacee.jsx";

const COLORS = [
    "#c5f36a",
    "#60a5fa",
    "#f59e0b",
    "#f87171",
    "#a78bfa",
    "#2dd4bf",
];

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

const PatientAnalytics = ({
                              toothFinding = [],
                              conditions = [],
                              treatment = [],
                              tooth = [],
                              selectedYear = "all",
                              setSelectedYear,
                          }) => {

    const [activeDentition, setActiveDentition] = useState("permanent");

    // ----------------------------------------
    // HELPERS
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
                Number(item.id) === Number(finding.condition_id)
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
    // FILTER BY YEAR
    // ----------------------------------------

    const filteredFindings = useMemo(() => {
        return toothFinding.filter((item) => {
            if (selectedYear === "all") return true;

            return (
                getYear(item.created_at) === String(selectedYear)
            );
        });
    }, [toothFinding, selectedYear]);

    const conditionRecords = useMemo(
        () =>
            filteredFindings.filter(
                (item) => item.type === "Condition"
            ),
        [filteredFindings]
    );

    const treatmentRecords = useMemo(
        () =>
            filteredFindings.filter(
                (item) => item.type === "Treatment"
            ),
        [filteredFindings]
    );

    // ----------------------------------------
    // TREATMENT STATUS
    // ----------------------------------------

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
    // AFFECTED TEETH
    // ----------------------------------------

    const affectedTeeth = new Set(
        filteredFindings.map((item) => Number(item.tooth_id))
    );

    // ----------------------------------------
    // TOOTH COUNT
    // ----------------------------------------

    const getToothCounts = (toothId) => {
        const findings = filteredFindings.filter(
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

    // ----------------------------------------
    // TOOTH FINDINGS
    // ----------------------------------------

    const getFindingsByTooth = (toothId) => {
        return filteredFindings.filter(
            (item) =>
                Number(item.tooth_id) === Number(toothId)
        );
    };

    // ----------------------------------------
    // RENDER TOOTH
    // ----------------------------------------

    const renderTooth = (toothItem) => {
        const findings = getFindingsByTooth(toothItem.id);

        // Sort findings: latest record first
        const sortedFindings = [...findings].sort(
            (a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
        );

        // Get latest condition record
        const latestCondition = sortedFindings.find(
            (item) => item.type === "Condition"
        );

        // Get latest treatment record
        const latestTreatment = sortedFindings.find(
            (item) => item.type === "Treatment"
        );

        // Combine surfaces from condition records
        const surfaceMap = new Map();

        sortedFindings.forEach((finding) => {
            finding.surfaces?.forEach((surface) => {
                const surfaceId = Number(surface.surface_id);

                if (!surfaceMap.has(surfaceId)) {
                    surfaceMap.set(surfaceId, {
                        ...surface,
                        finding_id: finding.id,
                        condition: finding.condition,
                        procedure: finding.procedure,
                    });
                }
            });
        });

        const selectedSurfaces = Array.from(surfaceMap.values());

        // Select tooth component
        const ToothComponent = [
            "Central Incisor",
            "Lateral Incisor",
            "Canine",
        ].includes(toothItem.tooth_name)
            ? BoxFiveSurfacee
            : BoxFourSurfacee;

        const counts = getToothCounts(toothItem.id);

        // Pass condition record to box
        const currentTooth = {
            tooth: toothItem,
            condition: latestCondition?.condition,
            procedure: latestTreatment?.procedure,
            surfaces: selectedSurfaces,
        };

        return (
            <div
                key={toothItem.id}
                className="min-w-0 space-y-1"
            >
                {/* CONDITION AND TREATMENT COUNT */}
                <div className="flex justify-center gap-2 text-[10px] font-bold">
                <span className="text-red-500">
                    C: {counts.condition}
                </span>

                    <span className="text-blue-500">
                    T: {counts.treatment}
                </span>
                </div>

                {/* TOOTH SURFACE */}
                <div className="flex justify-center">
                    <ToothComponent
                        currentTooth={currentTooth}
                        skala="50"
                        selectedSurface={selectedSurfaces}
                    />
                </div>
            </div>
        );
    };

    // ----------------------------------------
    // ORDER TEETH
    // ----------------------------------------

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

    // ----------------------------------------
    // LINE CHART DATA
    // ----------------------------------------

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

    const upperPermanentChart = useMemo(
        () => createToothChartData(upperPermanent),
        [upperPermanent, filteredFindings]
    );

    const lowerPermanentChart = useMemo(
        () => createToothChartData(lowerPermanent),
        [lowerPermanent, filteredFindings]
    );

    const upperPrimaryChart = useMemo(
        () => createToothChartData(upperPrimary),
        [upperPrimary, filteredFindings]
    );

    const lowerPrimaryChart = useMemo(
        () => createToothChartData(lowerPrimary),
        [lowerPrimary, filteredFindings]
    );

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
            .map(([name, count]) => ({ name, count }))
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
            .map(([name, count]) => ({ name, count }))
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
            .map(([name, count]) => ({ name, count }))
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
    // REUSABLE COMPONENTS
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
            <h3 className="mb-4 text-base font-black">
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

    // ----------------------------------------
    // TOOTH LINE CHART
    // ----------------------------------------

    const ToothLineChart = ({ title, data }) => (
        <ChartCard title={title}>
            {data.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                    <LineChart
                        data={data}
                        margin={{
                            top: 10,
                            right: 10,
                            left: -20,
                            bottom: 5,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis
                            dataKey="tooth"
                            tick={{ fontSize: 10 }}
                            interval={0}
                        />

                        <YAxis
                            allowDecimals={false}
                            domain={[0, "auto"]}
                            tick={{ fontSize: 10 }}
                        />

                        <Tooltip />

                        <Legend />

                        <Line
                            type="monotone"
                            dataKey="condition"
                            name="Condition"
                            stroke="#ef4444"
                            strokeWidth={2.5}
                            dot={{ r: 3 }}
                            activeDot={{ r: 6 }}
                        />

                        <Line
                            type="monotone"
                            dataKey="treatment"
                            name="Treatment"
                            stroke="#3b82f6"
                            strokeWidth={2.5}
                            dot={{ r: 3 }}
                            activeDot={{ r: 6 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            ) : (
                <EmptyChart />
            )}
        </ChartCard>
    );

    // ----------------------------------------
    // DENTAL CHART SECTION
    // ----------------------------------------

    const ToothChartSection = ({
                                   title,
                                   toothList,
                                   columns,
                               }) => (
        <ChartCard title={title}>
            {toothList.length > 0 ? (
                <div
                    className="grid gap-x-2 gap-y-5"
                    style={{
                        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    }}
                >
                    {toothList.map((item) => (
                        <div
                            key={item.id}
                            className="min-w-0 text-center"
                        >
                            <div className="mb-2 text-xs font-black">
                                {item.tooth_number}
                            </div>

                            {renderTooth(item)}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="py-8 text-center text-sm text-gray-400">
                    No teeth available
                </p>
            )}
        </ChartCard>
    );

    // ----------------------------------------
    // DENTAL HISTORY
    // ----------------------------------------

    const dentalHistory = [...filteredFindings].sort(
        (a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
    );

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // ----------------------------------------
    // RETURN
    // ----------------------------------------

    return (
        <div className="space-y-6">

            {/* HEADER AND YEAR FILTER */}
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

            {/* ================================== */}
            {/* DENTITION TABS */}
            {/* ================================== */}

            <div className="space-y-5">
                <div className="flex gap-2 border-b-2 border-black pb-2">
                    <button
                        type="button"
                        onClick={() => setActiveDentition("permanent")}
                        className={`border-2 border-black px-5 py-2.5 text-sm font-black transition-all ${
                            activeDentition === "permanent"
                                ? "bg-black text-white shadow-[3px_3px_0px_#c5f36a]"
                                : "bg-white text-black hover:bg-gray-100"
                        }`}
                    >
                        Permanent Teeth
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveDentition("primary")}
                        className={`border-2 border-black px-5 py-2.5 text-sm font-black transition-all ${
                            activeDentition === "primary"
                                ? "bg-black text-white shadow-[3px_3px_0px_#c5f36a]"
                                : "bg-white text-black hover:bg-gray-100"
                        }`}
                    >
                        Primary Teeth
                    </button>
                </div>

                {activeDentition === "permanent" && (
                    <div className="space-y-5">
                        <h3 className="text-lg font-black">Permanent Dentition</h3>

                        <div className="space-y-3">
                            <ToothLineChart
                                title="Upper Jaw - Condition & Treatment Count"
                                data={upperPermanentChart}
                            />

                            <ToothChartSection
                                title="Upper Permanent Dental Chart"
                                toothList={upperPermanent}
                                columns={16}
                            />
                        </div>

                        <div className="space-y-3">
                            <ToothChartSection
                                title="Lower Permanent Dental Chart"
                                toothList={lowerPermanent}
                                columns={16}
                            />

                            <ToothLineChart
                                title="Lower Jaw - Condition & Treatment Count"
                                data={lowerPermanentChart}
                            />
                        </div>
                    </div>
                )}

                {activeDentition === "primary" && (
                    <div className="space-y-5">
                        <h3 className="text-lg font-black">Primary Dentition</h3>

                        <div className="space-y-3">
                            <ToothLineChart
                                title="Upper Primary - Condition & Treatment Count"
                                data={upperPrimaryChart}
                            />

                            <ToothChartSection
                                title="Upper Primary Dental Chart"
                                toothList={upperPrimary}
                                columns={10}
                            />
                        </div>

                        <div className="space-y-3">
                            <ToothChartSection
                                title="Lower Primary Dental Chart"
                                toothList={lowerPrimary}
                                columns={10}
                            />

                            <ToothLineChart
                                title="Lower Primary - Condition & Treatment Count"
                                data={lowerPrimaryChart}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* ================================== */}
            {/* CONDITION AND TREATMENT DISTRIBUTION */}
            {/* ================================== */}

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
                                    fill="#f87171"
                                    stroke="#000"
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
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart />
                    )}
                </ChartCard>
            </div>

            {/* ================================== */}
            {/* TREATMENT STATUS AND AFFECTED TEETH */}
            {/* ================================== */}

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
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart />
                    )}
                </ChartCard>
            </div>

            {/* ================================== */}
            {/* YEARLY TREND */}
            {/* ================================== */}

            <ChartCard title="Dental Health Trend by Year">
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
                                stroke="#ef4444"
                                strokeWidth={3}
                                activeDot={{ r: 7 }}
                            />

                            <Line
                                type="monotone"
                                dataKey="treatment"
                                name="Treatment"
                                stroke="#3b82f6"
                                strokeWidth={3}
                                activeDot={{ r: 7 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <EmptyChart />
                )}
            </ChartCard>

            {/* ================================== */}
            {/* DENTAL HISTORY */}
            {/* ================================== */}

            <ChartCard title="Dental History">
                {dentalHistory.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                            <thead>
                            <tr className="border-b-2 border-black bg-gray-100">
                                <th className="p-3">Date</th>
                                <th className="p-3">Tooth</th>
                                <th className="p-3">Type</th>
                                <th className="p-3">Description</th>
                                <th className="p-3">Status</th>
                            </tr>
                            </thead>

                            <tbody>
                            {dentalHistory.map((item) => (
                                <tr
                                    key={item.id}
                                    className="border-b border-gray-200"
                                >
                                    <td className="p-3">
                                        {formatDate(item.created_at)}
                                    </td>

                                    <td className="p-3 font-bold">
                                        {getToothNumber(item)}
                                    </td>

                                    <td className="p-3">
                                            <span
                                                className={
                                                    item.type === "Condition"
                                                        ? "font-bold text-red-500"
                                                        : "font-bold text-blue-500"
                                                }
                                            >
                                                {item.type}
                                            </span>
                                    </td>

                                    <td className="p-3">
                                        {item.type === "Condition"
                                            ? getConditionName(item)
                                            : getProcedureName(item)}
                                    </td>

                                    <td className="p-3">
                                        {item.status || "-"}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyChart />
                )}
            </ChartCard>

        </div>
    );
};

export default PatientAnalytics;

