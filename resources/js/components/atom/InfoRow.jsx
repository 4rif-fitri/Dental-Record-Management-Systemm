
const InfoRow = ({ label, value }) => {
    return (
        <div className="flex items-start gap-3 border-b border-gray-200 py-3">
            <p className="min-w-0 text-sm leading-6 text-black">
                <span className="mr-2 font-semibold text-gray-500">
                    {label}:
                </span>

                <span className="break-words font-bold text-black">
                    {value}
                </span>
            </p>
        </div>
    );
};

export default InfoRow;
