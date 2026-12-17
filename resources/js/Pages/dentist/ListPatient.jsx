
import React, { useEffect, useState } from "react";
import MainLayout from "../../layout/mainLayout";
import QueueListModal from "../../components/modal/QueueListModal.jsx";
import PatientTable from "../../components/molecules/Patient/PatientList.jsx";
import { route } from "ziggy-js";
import api from "@/lib/axios";

const ListPatient = () => {
    const [showPopup, setShowPopup] = useState(false);
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");

    const handleSearch = async () => {
        try {
            const response = await api.post("/patient/search", {
                keyword: search,
            });

            setPatients(response.data);

            console.log(response.data);
        } catch (error) {
            console.error(error.response?.data || error);
        }
    };

    const getAllPatient = async () => {
        try {
            const response = await api.get(route("getAllPatient"));
            console.log(response.data);
            setPatients(response.data);
        } catch (error) {
            console.error("Status:", error.response?.status);
            console.error("Response:", error.response?.data);
            console.error("Error:", error);
        }
    };

    useEffect(() => {
        getAllPatient();
    }, []);

    return (
        <MainLayout>
            {showPopup && (
                <QueueListModal setShowPopup={setShowPopup} />
            )}

            <div className="min-h-87.5 w-full border border-black bg-white p-3 text-black shadow-[2px_2px_0px_#000] sm:p-4">

                <div className="mb-5 flex items-center justify-between border-b border-black pb-4">
                    <h1 className="text-2xl font-black tracking-tight text-black sm:text-3xl">
                        Patients
                    </h1>

                    <button
                        type="button"
                        onClick={() => setShowPopup(true)}
                        className="border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        In Queues
                    </button>
                </div>

                <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row">

                    <div className="relative w-full">
                        <input
                            type="text"
                            placeholder="Ic / Passport Number / Student ID/ Staff ID"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-sm border border-black bg-white px-4 py-2.5 text-sm text-black outline-none placeholder:text-gray-400 focus:bg-[#f1f0f5]"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleSearch}
                            type="button"
                            className="h-10 w-25 border border-black bg-black text-xs font-bold text-white transition hover:bg-[#c5f36a] hover:text-black"
                        >
                            Search
                        </button>
                    </div>

                </div>

                <PatientTable role={"Dentist"} datas={patients} />

            </div>
        </MainLayout>
    );
};

export default ListPatient;
