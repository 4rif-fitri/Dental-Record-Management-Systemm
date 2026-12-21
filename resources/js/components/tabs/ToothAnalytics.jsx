
import ToothLineChart from "@/components/atom/ToothLineChart.jsx";
import ToothChartSection from "@/components/atom/ToothChartSection.jsx";

const ToothAnalytics = ({
                            activeDentition,
                            setActiveDentition,
                            upperPermanentChart,
                            lowerPermanent,
                            upperPrimaryChart,
                            upperPrimary,
                            lowerPrimary,
                            lowerPrimaryChart,
                            lowerPermanentChart,
                            upperPermanent,
                            filteredFindings = [],
                            getToothCounts,
                            conditions = [],
                        }) => {

    // ==========================================
    // GET CURRENT DENTITION TEETH
    // ==========================================

    const currentTeeth =
        activeDentition === "permanent"
            ? [...upperPermanent, ...lowerPermanent]
            : [...upperPrimary, ...lowerPrimary];

    // Remove duplicate teeth
    const uniqueTeeth = [
        ...new Map(
            currentTeeth.map(tooth => [
                String(tooth.id ?? tooth.tooth_number),
                tooth,
            ])
        ).values(),
    ];

    // ==========================================
    // GET LATEST CONDITION CODE FOR EACH TOOTH
    // ==========================================

    const getLatestConditionCode = (toothId) => {

        const records = filteredFindings
            .filter(record =>
                String(record.tooth_id) === String(toothId) &&
                record.condition_id != null
            )
            .sort((a, b) => {
                const dateA = new Date(
                    a.created_at || a.updated_at || 0
                ).getTime();

                const dateB = new Date(
                    b.created_at || b.updated_at || 0
                ).getTime();

                return dateB - dateA;
            });

        const latestRecord = records[0];

        if (!latestRecord) {
            return null;
        }

        const condition = conditions.find(
            item =>
                String(item.id) === String(latestRecord.condition_id)
        );

        return String(
            latestRecord.condition_code ??
            latestRecord.condition?.condition_code ??
            condition?.condition_code ??
            ""
        ).trim().toUpperCase();
    };

    // ==========================================
    // BASIC TOOTH STATISTICS
    // ==========================================

    const missingCodes = ["2", "2A"];

    const totalTeeth = uniqueTeeth.length;

    const missingTeeth = uniqueTeeth.filter(tooth => {
        const code = getLatestConditionCode(tooth.id);

        return missingCodes.includes(code);
    }).length;

    const healthyTeeth = uniqueTeeth.filter(tooth => {
        const code = getLatestConditionCode(tooth.id);

        return code === "0";
    }).length;

    const remainingTeeth = Math.max(
        totalTeeth - missingTeeth,
        0
    );

    // ==========================================
    // STATISTICS CARD
    // ==========================================

    const statistics = [
        {
            title: "Total Teeth",
            value: totalTeeth,
            description: "Total number of teeth",
            color: "bg-gray-100",
        },
        {
            title: "Teeth Remaining",
            value: remainingTeeth,
            description: "Not recorded as missing",
            color: "bg-blue-100",
        },
        {
            title: "Healthy Teeth",
            value: healthyTeeth,
            description: "Condition code 0",
            color: "bg-green-100",
        },
        {
            title: "Missing Teeth",
            value: missingTeeth,
            description: "Condition code 2 / 2a",
            color: "bg-red-100",
        },
    ];

    return (
        <div className="space-y-5">

            {/* ==================================
                BASIC TOOTH STATISTICS
            ================================== */}

            <div className="space-y-3">

                <div>
                    <h3 className="text-lg font-black">
                        {activeDentition === "permanent"
                            ? "Permanent Teeth Statistics"
                            : "Primary Teeth Statistics"}
                    </h3>

                    <p className="text-sm text-gray-500">
                        Basic dental condition overview.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

                    {statistics.map((item) => (
                        <div
                            key={item.title}
                            className={`border-2 border-black p-4 shadow-[3px_3px_0px_#000] ${item.color}`}
                        >
                            <p className="text-sm font-bold">
                                {item.title}
                            </p>

                            <p className="mt-2 text-3xl font-black">
                                {item.value}
                            </p>

                            <p className="mt-1 text-xs text-gray-600">
                                {item.description}
                            </p>
                        </div>
                    ))}

                </div>

                <p className="text-xs text-gray-500">
                    Teeth remaining = total teeth minus teeth recorded
                    as missing. Healthy teeth are counted using the
                    latest available condition record for each tooth.
                </p>

            </div>

            {/* ==================================
                DENTITION SWITCH
            ================================== */}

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

            {/* ==================================
                PERMANENT DENTITION
            ================================== */}

            {activeDentition === "permanent" && (
                <div className="space-y-5">

                    <h3 className="text-lg font-black">
                        Permanent Dentition
                    </h3>

                    <div className="space-y-3 border-2">

                        <ToothLineChart
                            title="Upper Jaw - Condition & Treatment Count"
                            data={upperPermanentChart}
                        />

                        <ToothChartSection
                            title=""
                            toothList={upperPermanent}
                            columns={16}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts}
                        />

                    </div>

                    <div className="space-y-3 border-2">

                        <ToothChartSection
                            title="Lower Jaw - Condition & Treatment Count"
                            toothList={lowerPermanent}
                            columns={16}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts}
                        />

                        <ToothLineChart
                            title=""
                            data={lowerPermanentChart}
                            upperPermanentChart
                        />

                    </div>

                </div>
            )}

            {/* ==================================
                PRIMARY DENTITION
            ================================== */}

            {activeDentition === "primary" && (
                <div className="space-y-5">

                    <h3 className="text-lg font-black">
                        Primary Dentition
                    </h3>

                    <div className="space-y-3 border-2">

                        <ToothLineChart
                            title="Upper Primary - Condition & Treatment Count"
                            data={upperPrimaryChart}
                        />

                        <ToothChartSection
                            title=""
                            toothList={upperPrimary}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts}
                            columns={10}
                        />

                    </div>

                    <div className="space-y-3 border-2">

                        <ToothChartSection
                            title=""
                            toothList={lowerPrimary}
                            filteredFindings={filteredFindings}
                            getToothCounts={getToothCounts}
                            columns={10}
                        />

                        <ToothLineChart
                            title=""
                            data={lowerPrimaryChart}
                        />

                    </div>

                </div>
            )}

        </div>
    );
};

export default ToothAnalytics;
