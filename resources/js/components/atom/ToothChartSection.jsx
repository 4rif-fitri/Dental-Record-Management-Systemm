
import ChartCard from "@/components/atom/ChartCard.jsx";
import BoxFourSurfacee from "@/components/tooth/box/BoxFourSurfacee.jsx";
import BoxFiveSurfacee from "@/components/tooth/box/BoxFiveSurfacee.jsx";

const ToothChartSection = ({
                               title,
                               toothList,
                               columns,
                               filteredFindings,
                               getToothCounts,
                           }) => {

    const getFindingsByTooth = (toothId) => {
        return filteredFindings.filter(
            (item) => Number(item.tooth_id) === Number(toothId)
        );
    };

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

        const selectedSurfaces = Array.from(
            surfaceMap.values()
        );

        // =====================================
        // SELECT TOOTH COMPONENT
        // Incisor & Canine = 4 surfaces
        // Premolar & Molar = 5 surfaces
        // =====================================

        const fourSurfaceTeeth = [
            "Central Incisor",
            "Lateral Incisor",
            "Canine",
        ];

        const ToothComponent = fourSurfaceTeeth.includes(
            toothItem.tooth_name
        )
            ? BoxFourSurfacee
            : BoxFiveSurfacee;

        const counts = getToothCounts
            ? getToothCounts(toothItem.id)
            : {};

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

    return (
        <ChartCard title={title}>

            {toothList.length > 0 ? (

                <div
                    className="grid"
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
};

export default ToothChartSection;
