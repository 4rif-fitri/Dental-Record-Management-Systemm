
import BoxConditionCondition from "@/components/molecules/Examination/BoxConditionCondition.jsx";

const Condition = ({
                       toothFinding = [],
                       laodToothFinding,
                       setShowUpdateToothCondition,
                       setCurrentToothFinding
                   }) => {

    // Filter Condition records only
    const conditions = toothFinding.filter(
        (data) => data.type === "Condition"
    );

    return (
        <div className="mt-10 mb-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-2">

            {conditions.length > 0 ? (

                conditions.map((item) => (

                    <BoxConditionCondition
                        key={item.id}
                        procedure={item}
                        setShowUpdateToothCondition={setShowUpdateToothCondition}
                        setCurrentToothFinding={setCurrentToothFinding}
                    />

                ))

            ) : (

                <div className="col-span-full text-center text-gray-400 py-10">
                    No condition records found.
                </div>

            )}

        </div>
    );
};

export default Condition;
