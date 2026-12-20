import {CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";
import React from "react";
import ChartCard from "@/components/atom/ChartCard.jsx";
import EmptyChart from "@/components/atom/EmptyChart.jsx";

const ToothLineChart = ({title, data}) => {
    return (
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
                        {/*<Legend />*/}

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
    )
}
export default ToothLineChart
