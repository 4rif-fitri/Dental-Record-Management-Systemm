
import React, { useEffect, useState } from "react";
import QueueTable from "../molecules/Queue/QueueTable.jsx";
import PageTitle from "@/components/atom/PageTitle.jsx";
import api from "@/lib/axios.js";
import { route } from "ziggy-js";
import Swal from "sweetalert2";

const QueueListModal = ({ setShowPopup, role }) => {

    const [queues, setQueues] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [callingId, setCallingId] = useState(null);

    // Load today's queue
    const loadQueue = async () => {
        try {
            setIsLoading(true);

            const response = await api.get(
                route("getAllQueue")
            );

            const data = response.data ?? [];

            const sortedQueue = [...data].sort(
                (a, b) =>
                    new Date(b.created_at) - new Date(a.created_at)
            );

            setQueues(sortedQueue);

        } catch (error) {
            console.error(
                "Load queue error:",
                error.response?.data || error.message
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleCallQueue = async (id) => {
        try {
            setCallingId(id);

            const response = await api.put(
                route("callQueue", { id })
            );

            const updatedQueue = response.data;

            // Update queue state without refreshing page
            setQueues(prev =>
                prev.map(item =>
                    item.id === id
                        ? {
                            ...item,
                            status: updatedQueue.status
                        }
                        : item
                )
            );

        } catch (error) {
            console.error(
                "Call queue error:",
                error.response?.data || error.message
            );
        } finally {
            setCallingId(null);
        }
    };

    useEffect(() => {
        loadQueue();
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 text-black">

            <div className="w-full max-w-5xl border border-black bg-white p-6 shadow-[4px_4px_0px_#000]">

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-black pb-4">
                    <PageTitle title={"Queue List"} />

                    <button
                        type="button"
                        onClick={() => setShowPopup(false)}
                        className="border border-black bg-[#f1f0f5] px-5 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        Close
                    </button>
                </div>

                <QueueTable
                    queues={queues}
                    role={role}
                    isLoading={isLoading}
                    callingId={callingId}
                    onCallQueue={handleCallQueue}
                />

            </div>

        </div>
    );
};

export default QueueListModal;
