import ToothLineChart from "@/components/atom/ToothLineChart.jsx";
import ToothChartSection from "@/components/atom/ToothChartSection.jsx";

const ToothAnalytics = ({
    activeDentition, setActiveDentition, upperPermanentChart, lowerPermanent,
    upperPrimaryChart, upperPrimary, lowerPrimary, lowerPrimaryChart,
    lowerPermanentChart, upperPermanent, filteredFindings, getToothCounts
}) => {

    return (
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

                    <div className="space-y-3 border-2">
                        <ToothLineChart
                            // title=""
                            title="Upper Jaw - Condition & Treatment Count"
                            data={upperPermanentChart}
                        />

                        <ToothChartSection
                            title=""
                            // title="Upper Permanent Dental Chart"
                            toothList={upperPermanent}
                            columns={16}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts}
                        />
                    </div>

                    <div className="space-y-3 border-2">
                        <ToothChartSection
                            title="Lower Jaw - Condition & Treatment Count"
                            // title="Lower Permanent Dental Chart"
                            toothList={lowerPermanent}
                            columns={16}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts }
                        />

                        <ToothLineChart
                            title=""
                            // title="Lower Jaw - Condition & Treatment Count"
                            data={lowerPermanentChart}
                            upperPermanentChart
                        />
                    </div>
                </div>
            )}

            {activeDentition === "primary" && (
                <div className="space-y-5">
                    <h3 className="text-lg font-black">Primary Dentition</h3>

                    <div className="space-y-3 border-2">
                        <ToothLineChart
                            title="Upper Primary - Condition & Treatment Count"
                            // title="Upper Primary - Condition & Treatment Count"
                            data={upperPrimaryChart}
                        />

                        <ToothChartSection
                            title=""
                            // title="Upper Primary Dental Chart"
                            toothList={upperPrimary}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts}
                            columns={10}
                        />
                    </div>

                    <div className="space-y-3 border-2">
                        <ToothChartSection
                            title="Lower Primary - Condition & Treatment Count"
                            // title="Lower Primary Dental Chart"
                            toothList={lowerPrimary}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts}
                            columns={10}
                        />

                        <ToothLineChart
                            title=""
                            // title="Lower Primary - Condition & Treatment Count"
                            data={lowerPrimaryChart}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}
export default ToothAnalytics
