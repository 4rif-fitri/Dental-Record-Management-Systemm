import {Activity,Stethoscope,CalendarDays,HeartPulse} from "lucide-react";
import {ResponsiveContainer,BarChart,Bar,PieChart,Pie,Cell,LineChart,Line,XAxis,YAxis,CartesianGrid,Tooltip,Legend,} from "recharts";
import SummaryCard from "@/components/atom/SummaryCard.jsx";
import EmptyChart from "@/components/atom/EmptyChart.jsx";
import ChartCard from "@/components/atom/ChartCardd.jsx";

const COLORS = [
    "#c5f36a", "#60a5fa", "#f59e0b",
    "#f87171", "#a78bfa", "#2dd4bf",
];

const ToothAnalytics = ({
    conditionRecords, treatmentRecords, affectedTeeth, completedTreatments,
    conditionDistribution, treatmentDistribution, treatmentStatus,
    toothDistribution, yearlyTrend,
}) => {
    return (
        <>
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
        </>
    )
}
export default ToothAnalytics
