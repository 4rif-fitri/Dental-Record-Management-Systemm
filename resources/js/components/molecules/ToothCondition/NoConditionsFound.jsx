
const NoConditionsFound = () => {
    return (
        <tr>
            <td colSpan="6" className="py-16 text-center">
                <div className="flex flex-col items-center gap-2">
                    <div className="text-4xl font-bold text-gray-400">
                        &#9776;
                    </div>

                    <p className="font-bold text-black">
                        No conditions found
                    </p>

                    <p className="text-xs font-medium text-gray-500">
                        Add a new condition or try another search.
                    </p>
                </div>
            </td>
        </tr>
    );
};

export default NoConditionsFound;
