
const AppointmentNavigation = ({
                                   handlePreviousWeek,
                                   formatDate,
                                   weekStart,
                                   weekEnd,
                                   handleNextWeek
                               }) => {
    return (
        <div className="mb-5 flex flex-wrap items-center gap-2">
            <button
                type="button"
                aria-label="Previous week"
                onClick={handlePreviousWeek}
                className="flex h-9 w-9 cursor-pointer items-center justify-center border border-black bg-white text-xl text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#c5f36a] hover:shadow-none"
            >
                <i className="fa-solid fa-lg fa-circle-arrow-left text-black"></i>
            </button>

            <div className="flex items-center gap-2 border border-black bg-white px-3 py-2 text-xs font-bold text-black shadow-[2px_2px_0px_#000]">
                <span>
                    {new Date(`${formatDate(weekStart)}T12:00:00`).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                    })}
                    {" – "}
                    {new Date(`${formatDate(weekEnd)}T12:00:00`).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                    })}
                </span>
            </div>

            <button
                type="button"
                aria-label="Next week"
                onClick={handleNextWeek}
                className="flex h-9 w-9 cursor-pointer items-center justify-center border border-black bg-white text-xl text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#c5f36a] hover:shadow-none"
            >
                <i className="fa-solid fa-lg fa-circle-arrow-right text-black"></i>
            </button>
        </div>
    );
};

export default AppointmentNavigation;
