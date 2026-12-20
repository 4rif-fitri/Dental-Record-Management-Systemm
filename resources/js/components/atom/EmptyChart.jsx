import {AlertCircle,} from "lucide-react";

const EmptyChart = () => {
    return (
        <div className="flex h-[260px] flex-col items-center justify-center text-gray-400">
            <AlertCircle size={32} />

            <p className="mt-2 text-sm font-semibold">
                No data available
            </p>
        </div>
    )
}
export default EmptyChart
