
const AppointmenStatusBooked = ({
                                    selectedAppointment,
                                    handleStatusChange
                                }) => {
    console.log(selectedAppointment);

    if (!selectedAppointment) return null;

    return (
        <>
            <div className="grid grid-cols-[90px_minmax(0,1fr)] items-center gap-2 text-sm text-black">
                <span className="font-bold">Status</span>

                <div className="border border-black bg-[#c5f36a] px-2 py-2 text-center text-xs font-bold text-black">
                    {selectedAppointment.status}
                </div>
            </div>

            {[
                ["Patient Name", selectedAppointment.patientName],
                ["Ic/Passport", selectedAppointment.ic],
                ["Phone Number", selectedAppointment.phone],
                ["Student/Staff ID", selectedAppointment.staffId],
                ["Gender", selectedAppointment.gender],
                ["Email Address", selectedAppointment.email],
                ["Is Approved", selectedAppointment.approval],
            ].map(([label, value]) => (
                <div
                    key={label}
                    className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 border-b border-black/20 py-2 text-xs text-black"
                >
                    <span className="font-bold text-gray-600">
                        {label}
                    </span>

                    <span className="break-words font-semibold text-black">
                        {value || "-"}
                    </span>
                </div>
            ))}

            <div className="flex flex-wrap justify-end gap-3 pt-12">
                {selectedAppointment.approval === "pending" && (
                    <>
                        <button
                            type="button"
                            onClick={() => handleStatusChange("Reject")}
                            className="min-w-[100px] flex-1 border border-black bg-red-500 px-4 py-2 text-sm font-bold text-white shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                        >
                            Reject
                        </button>

                        <button
                            type="button"
                            onClick={() => handleStatusChange("Accept")}
                            className="min-w-[100px] flex-1 border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                        >
                            Accept
                        </button>
                    </>
                )}
            </div>
        </>
    );
};

export default AppointmenStatusBooked;
