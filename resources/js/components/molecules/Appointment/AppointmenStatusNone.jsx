
import React, { useState, useEffect } from "react";

const AppointmenStatusNone = ({
                                  selectedAppointment,
                                  handleStatusChange
                              }) => {
    const [status, setStatus] = useState("None");

    useEffect(() => {
        setStatus(
            selectedAppointment?.status === "Available" ||
            selectedAppointment?.status === "Unavailable"
                ? selectedAppointment.status
                : "None"
        );
    }, [selectedAppointment]);

    return (
        <>
            <div className="grid grid-cols-[90px_minmax(0,1fr)] items-center gap-2 text-sm text-black">
                <span className="font-bold">Status</span>
                <div className="border border-black bg-[#f1f0f5] px-2 py-2 text-center text-xs font-bold text-black">
                    {selectedAppointment?.status || "None"}
                </div>

                <span className="font-bold">Day</span>
                <div className="border border-black bg-white px-2 py-2 text-xs font-semibold text-black">
                    {selectedAppointment?.day || "-"}
                </div>

                <span className="font-bold">Time</span>
                <div className="border border-black bg-white px-2 py-2 text-xs font-semibold text-black">
                    {selectedAppointment?.time || "-"}
                </div>

                <span className="font-bold">Date</span>
                <div className="border border-black bg-white px-2 py-2 text-xs font-semibold text-black">
                    {selectedAppointment?.date || "-"}
                </div>

                <span className="font-bold">Change Status</span>
                <select
                    value={status}
                    className="w-full border border-black bg-white px-3 py-2 text-xs font-bold text-black outline-none shadow-[2px_2px_0px_#000] focus:bg-[#f1f0f5]"
                    onChange={(e) => setStatus(e.target.value)}
                >
                    {/*<option value="None">None</option>*/}
                    <option value="Available">Available</option>
                    <option value="Unavailable">Unavailable</option>
                </select>
            </div>

            <div className="flex">
                <button
                    type="button"
                    // disabled={
                    //     !selectedAppointment?.id ||
                    //     status === "None" ||
                    //     status === selectedAppointment?.status
                    // }
                    onClick={() => handleStatusChange("Save", status)}
                    className="min-w-[100px] flex-1 border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                >
                    Save
                </button>
            </div>
        </>
    );
};

export default AppointmenStatusNone;
