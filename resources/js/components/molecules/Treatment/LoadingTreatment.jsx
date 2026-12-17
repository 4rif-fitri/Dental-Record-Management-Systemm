
const LoadingTreatment = () => {
    return (
        <tr>
            <td colSpan="5" className="py-16 text-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-9 w-9 animate-spin border-4 border-black/20 border-t-black" />

                    <p className="text-sm font-bold text-black">
                        Loading treatments...
                    </p>
                </div>
            </td>
        </tr>
    );
};

export default LoadingTreatment;
