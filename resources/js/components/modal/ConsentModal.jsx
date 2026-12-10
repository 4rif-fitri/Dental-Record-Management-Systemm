import ConsentTab from "@/components/tabs/ConsentTab.jsx";
import { useEffect, useState } from "react";
import api from "@/lib/axios.js";
import { route } from "ziggy-js";
import { usePage } from "@inertiajs/react";

const ConsentModal = () => {
    const { auth } = usePage().props;
    const userId = auth?.user?.id;

    const [patientDetails, setPatientDetails] = useState(null);
    const [consentAlreadySigned, setConsentAlreadySigned] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showConsent, setShowConsent] = useState(false);

    if(auth.user.role !== "patient") return

    useEffect(() => {

        let ignore = false;

        const fetchData = async () => {
            try {
                setIsLoading(true);

                const patientResponse = await api.get(
                    route("getPatientById", { id: userId })
                );

                const consentResponse = await api.get(
                    route("checkConsent")
                );

                if (!ignore) {
                    setPatientDetails(patientResponse.data);

                    const isSigned = consentResponse.data;

                    setConsentAlreadySigned(isSigned);

                    setShowConsent(
                        patientResponse.data.role === "patient" &&
                        isSigned === false
                    );
                }

                console.log(consentResponse)

            } catch (error) {
                console.error("API Error:", error.response?.status);
                console.error("API URL:", error.config?.url);
            } finally {
                if (!ignore) {
                    setIsLoading(false);
                }
            }
        };

        fetchData();

        return () => {
            ignore = true;
        };
        console.warn("asfd")
    }, [userId]);

    return (
        <>
            {showConsent && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

                    <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">

                        <div className="p-4 sm:p-6">
                            <ConsentTab
                                patientDetails={patientDetails}
                                setPatientDetails={setPatientDetails}
                                isSigned={consentAlreadySigned}
                                setShowConsent={setShowConsent}
                            />
                        </div>

                    </div>
                </div>
            )}
        </>
    );
};

export default ConsentModal;
