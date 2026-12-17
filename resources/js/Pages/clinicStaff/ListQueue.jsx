
import React, { useEffect, useState } from 'react';
import MainLayout from '../../layout/mainLayout';
import RegisterQueueModal from '../../components/modal/RegisterQueueModal.jsx';
import QueueTable from '../../components/molecules/Queue/QueueTable.jsx';
import { route } from "ziggy-js";
import api from "@/lib/axios.js";

const ListQueue = () => {

    const [showPopup, setShowPopup] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [queues, setQueues] = useState([]);

    const loadQueue = async () => {
        try {
            setIsLoading(true);

            const response = await api.get(route('getAllQueue'));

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

            setQueues([]);

        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadQueue();
    }, []);

    return (
        <MainLayout>

            {showPopup && (
                <RegisterQueueModal
                    setShowPopup={setShowPopup}
                    onSuccess={loadQueue}
                />
            )}

            <div className="min-h-[350px] w-full border border-black bg-white p-3 text-black shadow-[3px_3px_0px_#000] sm:p-4">

                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-2xl font-black tracking-tight text-black sm:text-3xl">
                        Queue List
                    </h2>

                    <button
                        type="button"
                        onClick={() => setShowPopup(true)}
                        className="w-40 border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        Register Patient
                    </button>

                </div>

                <div className="space-y-3">

                    <QueueTable
                        queues={queues}
                        role="Clinic Staff"
                        isLoading={isLoading}
                    />

                </div>

            </div>

        </MainLayout>
    );
};

export default ListQueue;
