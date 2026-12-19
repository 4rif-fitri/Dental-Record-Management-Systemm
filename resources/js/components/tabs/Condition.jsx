
import BoxConditionCondition from "@/components/molecules/Examination/BoxConditionCondition.jsx";

const Condition = ({
                       toothFinding = [],
                       laodToothFinding,
                       setShowUpdateToothCondition,
                       setCurrentToothFinding
                   }) => {

    const conditions = toothFinding.filter((data) => {
        if (data.type === "Condition") {
            return data.condition !== null;
        }

        if (data.type === "Treatment") {
            return data.procedure?.condition != null;
        }

        return false;
    });

    console.log({ toothFinding, conditions });

    return (
        <div className="mt-10 mb-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-2">

            {conditions.length > 0 ? (

                conditions.map((item) => {

                    // Get condition from the correct relationship
                    const condition =
                        item.type === "Treatment"
                            ? item.procedure?.condition
                            : item.condition;

                    return (
                        <BoxConditionCondition
                            key={item.id}
                            procedure={{
                                ...item,
                                condition,
                                isTreatment: item.type === "Treatment",
                            }}
                            setShowUpdateToothCondition={setShowUpdateToothCondition}
                            setCurrentToothFinding={setCurrentToothFinding}
                        />
                    );
                })

            ) : (
                <div className="col-span-full text-center text-gray-400 py-10">
                    No condition records found.
                </div>
            )}

        </div>
    );
};

export default Condition;
