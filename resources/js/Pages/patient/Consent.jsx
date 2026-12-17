
import MainLayout from "@/layout/MainLayout.jsx";
import React, { useEffect, useState } from "react";
import { route } from "ziggy-js";
import { usePage } from "@inertiajs/react";
import api from "@/lib/axios.js";
import ConsentTab from "@/components/tabs/ConsentTab.jsx";
import PageTitle from "@/components/atom/PageTitle.jsx";

const Consent = () => {

    const { auth } = usePage().props;
    const id = auth?.user?.id;

    const [patientDetails, setPatientDetails] = useState({});
    const [loading, setLoading] = useState(true);

    const getPatientById = async () => {

        try {
            setLoading(true);

            const response = await api.get(
                route("getPatientById", { id })
            );

            setPatientDetails(response.data ?? {});

        } catch (error) {
            console.error(
                "Error loading patient:",
                error.response?.data || error.message
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) getPatientById();
    }, [id]);

    const isSigned = Boolean(patientDetails?.consent_sign_url);

    return (
        <MainLayout>

            <div className="h-auto w-full border border-black bg-white p-3 text-black shadow-[3px_3px_0px_#000] sm:p-4">

                <div className="mb-4 border-b border-black pb-3">
                    <PageTitle title="Patient Consent" />
                </div>

                <div className="mb-2 flex flex-col gap-3 p-4">

                    {loading ? (

                        <div className="flex justify-center p-5">
                            <span className="loading loading-spinner loading-md text-black" />
                        </div>

                    ) : (

                        <>
                            <ConsentTab
                                patientDetails={patientDetails}
                                setPatientDetails={setPatientDetails}
                                isSigned={isSigned}
                            />

                            {isSigned && (
                                <div className="mt-3 border border-black bg-[#c5f36a] p-4 shadow-[2px_2px_0px_#000]">

                                    <div className="flex items-center gap-3">

                                        <div>
                                            <div className="font-black text-black">
                                                Patient Consent Already Signed
                                            </div>

                                            <div className="text-xs font-semibold text-gray-700">
                                                Consent signature verified.
                                            </div>
                                        </div>

                                    </div>

                                </div>
                            )}

                        </>

                    )}

                </div>

            </div>

        </MainLayout>
    );
};

export default Consent;
