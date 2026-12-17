
const AppointmentTableContent = ({ days, handleClickDetail }) => {

    const times = [
        "08:00", "09:00", "10:00",
        "11:00", "12:00", "13:00",
        "14:00", "15:00", "16:00",
    ];

    const getStatusStyle = (status) => {
        if (status === "Available")
            return "border border-black bg-[#c5f36a] text-black";

        if (status === "Booked")
            return "border border-black bg-blue-100 text-blue-800";

        if (status === "Unavailable")
            return "border border-black bg-red-100 text-red-700";

        if (status === "None")
            return "border border-black bg-[#f1f0f5] text-gray-600";
    };

    const formatDisplayDate = (date) => {
        return new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    return (
        <table className="w-full min-w-[700px] table-fixed border-collapse text-center text-sm text-black">

            <thead>
            <tr className="bg-[#f1f0f5]">
                <th className="w-[88px] px-2 py-4 text-lg font-black">
                    Time
                </th>

                {days.map((day) => (
                    <th
                        key={day.date}
                        className="px-1 py-3 font-black"
                    >
                        <div>{day.name}</div>
                        <div className="text-xs font-medium text-gray-600">
                            {formatDisplayDate(day.date)}
                        </div>
                    </th>
                ))}
            </tr>
            </thead>

            <tbody>
            {times.map((time) => (
                <tr key={time} className="bg-white">

                    <td className="px-1 py-2 text-base font-bold">
                        {time}
                    </td>

                    {days.map((day) => {
                        const appointment = day.appointments.find(
                            (item) => item.time_slot === time
                        );

                        const status = appointment
                            ? appointment.status
                            : "none";

                        const displayStatus =
                            status.charAt(0).toUpperCase() +
                            status.slice(1).toLowerCase();

                        return (
                            <td
                                key={day.date}
                                className="border border-black p-1"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleClickDetail(
                                            appointment,
                                            day,
                                            time
                                        )
                                    }
                                    className={`btn-appointment w-full cursor-pointer whitespace-nowrap px-1 py-2 text-xs font-bold transition hover:brightness-95 ${getStatusStyle(displayStatus)}`}
                                >
                                    {displayStatus}
                                </button>
                            </td>
                        );
                    })}

                </tr>
            ))}
            </tbody>

        </table>
    );
};

export default AppointmentTableContent;
