
import React, { useEffect, useState } from "react";
import MainLayout from "../../layout/mainLayout";
import { route } from "ziggy-js";
import api from "@/lib/axios.js";
import { usePage } from "@inertiajs/react";
import PageTitle from "@/components/atom/PageTitle";
import TabsHeader from "@/components/molecules/Examination/TabsHeader.jsx";
import PatientDetails from "@/components/tabs/PatientDetailsTab.jsx";
import _condotionTab from "@/components/_exam/_tabs/_condotionTab.jsx";
import _treatmentTab from "@/components/_exam/_tabs/_treatmentTab.jsx";
import Tretment from "@/components/tabs/TretmentTab";
import Condition from "@/components/tabs/Condition.jsx";
import PenandaWarna from "@/components/molecules/Examination/PenandaWarna.jsx";
import LoadingPage from "@/components/atom/LoadingPage.jsx";
import MedicineModal from "@/components/modal/MedicineModal";
import MedicineTab from "@/components/tabs/MedicineTab.jsx";
import DentalChart3D from "@/components/tabs/DentalChart3D.jsx";
import Report from "@/components/modal/Report.jsx";
import PatientAnalytics from "@/components/tabs/PatientAnalytics.jsx";

const Examination = () => {

    const { auth } = usePage().props;
    const currentRole = auth?.user?.role;

    let linkTabs = [
        { text: "condition", label: "Condition" },
        { text: "treatment", label: "Treatment" },
        // { text: "3d", label: "3D" },
        { text: "analytics", label: "Analytics" },
        { text: "report", label: "Report" },
        // { text: "medicine", label: "Medicine" },
    ];

    const conditionTab = [
        { text: "2D", label: "2D" },
        { text: "3D", label: "3D" },
    ];

    const [activeTab, setActiveTab] = useState("condition");
    const [patientDetails, setPatientDetails] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const isSigned = Boolean(patientDetails?.consent_sign_url);
    const [toothFinding, setToothFinding] = useState([]);
    const [showUpdateToothProcedure, setShowUpdateToothProcedure] = useState(false);
    const [currentToothFinding, setCurrentToothFinding] = useState(null);
    const [showToothProcedure, setShowToothProcedure] = useState(false);
    const [currentTooth, setCurrentTooth] = useState(null);
    const [conditions, setConditions] = useState([]);
    const [treatment, setTreatment] = useState([]);
    const [surfaces, setSurfaces] = useState([]);
    const [surfaceCondition, setSurfaceCondition] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [tooth, setTooth] = useState([]);
    const [examinationMedicine, setExaminationMedicine] = useState([]);
    const [showToothCondition, setShowToothCondition] = useState(false);
    const [showUpdateToothCondition, setShowUpdateToothCondition] = useState(false);
    const [showAddMedicine, setShowAddMedicine] = useState(false);
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [conditionStatus, setConditionStatus] = useState("2D");

    // YEAR FILTER
    const [selectedYear, setSelectedYear] = useState("all");

// AVAILABLE YEARS
    const availableYears = [
        ...new Set(
            toothFinding
                .map((finding) => {
                    if (!finding.created_at) return null;
                    return String(finding.created_at).substring(0, 4);
                })
                .filter(Boolean)
        ),
    ].sort((a, b) => Number(b) - Number(a));

// FILTER RECORDS
    const filteredToothFinding =
        selectedYear === "all"
            ? toothFinding
            : toothFinding.filter((finding) => {
                if (!finding.created_at) return false;

                return (
                    String(finding.created_at).substring(0, 4) ===
                    String(selectedYear)
                );
            });

    const laodToothFinding = async () => {
        try {
            const id = auth.user.id;

            const response = await api.get(
                route("getFindingByPatientId", { id })
            );

            setToothFinding(response.data);

        } catch (error) {
            console.log(error);
        }
    };

    const getExaminationMedicine = async () => {
        try {
            const id = auth.user.id;

            const response = await api.get(
                route("getExaminationMedicineByPatientId", { id })
            );

            setExaminationMedicine(response.data ?? []);

        } catch (error) {
            console.error(
                "Error loading medicine:",
                error.response?.data || error.message
            );
        }
    };

    const handleToothSelect = (toothNumber) => {
        if (currentRole !== "dentist") return;

        const selectedTooth = tooth.find(
            item => String(item.tooth_number) === String(toothNumber)
        );

        if (!selectedTooth) {
            console.log("Tooth not found:", toothNumber);
            return;
        }

        setCurrentTooth(selectedTooth);
        setShowToothProcedure(true);
    };

    const fetchData = async () => {
        try {
            setIsLoading(true);

            const id = auth.user.id;

            const [
                patientResponse,
                conditionResponse,
                procedureResponse,
                surfaceResponse,
                medicineResponse,
                toothFindingResponse,
                toothResponse,
                examinationMedicineResponse,
                surfaceConditionResponse,
            ] = await Promise.all([
                api.get(route("getPatientById", { id })),
                api.get(route("getAllCondition")),
                api.get(route("getAllProcedure")),
                api.get(route("getAllSurface")),
                api.get(route("getAllMedicine")),
                api.get(route("getFindingByPatientId", { id })),
                api.get(route("getAllTooth")),
                api.get(route("getExaminationMedicineByPatientId", { id })),
                api.get(route("getAllSurfaceCondition")),
            ]);

            setPatientDetails(patientResponse.data);
            setConditions(conditionResponse.data);
            setTreatment(procedureResponse.data);
            setSurfaces(surfaceResponse.data);
            setMedicines(medicineResponse.data);
            setToothFinding(toothFindingResponse.data);
            setTooth(toothResponse.data);
            setExaminationMedicine(examinationMedicineResponse.data ?? []);
            setSurfaceCondition(surfaceConditionResponse.data);

            console.log({ conditions });
            console.log({ treatment });

        } catch (error) {
            console.error(
                "Error fetching examination data:",
                error.response?.data || error.message
            );

        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <MainLayout>

            {isLoading && <LoadingPage />}

            {showAddMedicine && (
                <MedicineModal
                    medicines={medicines}
                    setShowAddMedicine={setShowAddMedicine}
                    patientDetails={patientDetails}
                    getExaminationMedicine={getExaminationMedicine}
                    selectedMedicine={selectedMedicine}
                />
            )}

            {/*{showToothProcedure && (
                <_treatmentModal
                    setShowToothProcedure={setShowToothProcedure}
                    currentTooth={currentTooth}
                    setCurrentTooth={setCurrentTooth}
                    conditions={conditions}
                    treatment={treatment}
                    surfaces={surfaces}
                    patientDetails={patientDetails}
                    laodToothFinding={laodToothFinding}
                    surfaceCondition={surfaceCondition}
                />
            )}*/}

            {/*{showUpdateToothProcedure && (
                <_updateTreatmentModal
                    setShowUpdateToothProcedure={setShowUpdateToothProcedure}
                    currentToothFinding={currentToothFinding}
                    conditions={conditions}
                    treatment={treatment}
                    surfaces={surfaces}
                    laodToothFinding={laodToothFinding}
                />
            )}*/}

            {/*{showToothCondition && (
                <_conditionModal
                    laodToothFinding={laodToothFinding}
                    patientDetails={patientDetails}
                    setShowToothCondition={setShowToothCondition}
                    currentTooth={currentTooth}
                    setCurrentTooth={setCurrentTooth}
                    conditions={conditions}
                    surfaces={surfaces}
                />
            )}*/}

            {/*{showUpdateToothCondition && (
                <_updateConditionModal
                    setShowUpdateToothCondition={setShowUpdateToothCondition}
                    currentToothFinding={currentToothFinding}
                    conditions={conditions}
                    surfaces={surfaces}
                    laodToothFinding={laodToothFinding}
                />
            )}*/}

            <div className="h-auto w-full border border-black bg-white p-3 text-black shadow-[3px_3px_0px_#000] sm:p-4">

                <div className="mb-4 border-b border-black pb-3">
                    <PageTitle title="Patients Examination" />
                </div>

                <div className="mb-2 flex flex-col gap-2 p-4">

                    <TabsHeader
                        setActiveTab={setActiveTab}
                        linkTabs={linkTabs}
                        activeTab={activeTab}
                    />

                    {activeTab === "condition" && (
                        <div className="mb-8 grid grid-cols-2 items-center gap-2">

                            {conditionTab.map((tab) => (
                                <button
                                    key={tab.text}
                                    type="button"
                                    onClick={() => setConditionStatus(tab.label)}
                                    className={`w-full border border-black px-4 py-2 text-sm font-bold shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none ${
                                        conditionStatus === tab.label
                                            ? "bg-[#c5f36a] text-black"
                                            : "bg-white text-black hover:bg-[#f1f0f5]"
                                    }`}
                                >
                                    {tab.text}
                                </button>
                            ))}

                        </div>
                    )}{/* YEAR FILTER - CONDITION AND TREATMENT */}
                    {(activeTab === "condition" ||
                        activeTab === "treatment") && (
                        <div className="no-print mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <label
                                htmlFor="examination-year"
                                className="text-sm font-bold"
                            >
                                Filter Records by Year
                            </label>

                            <select
                                id="examination-year"
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="w-full border border-black bg-white px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] outline-none focus:bg-[#f1f0f5] sm:w-48"
                            >
                                <option value="all">All Years</option>

                                {availableYears.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}


                        {activeTab === "patient" && (
                            <PatientDetails
                                patientDetails={patientDetails}
                                isSigned={isSigned}
                            />
                        )}

                        {activeTab === "condition" && (
                            <>
                                {conditionStatus === "2D" && (
                                    <_condotionTab
                                        toothFinding={filteredToothFinding}
                                        setShowToothCondition={setShowToothCondition}
                                        setCurrentTooth={setCurrentTooth}
                                        currentTooth={currentTooth}
                                    />
                                )}

                                {conditionStatus === "3D" && (
                                    <DentalChart3D
                                        toothFinding={filteredToothFinding}
                                        onSelect={handleToothSelect}
                                    />
                                )}
                            </>
                        )}

                        {activeTab === "treatment" && (
                            <_treatmentTab
                                toothFinding={filteredToothFinding}
                                setShowToothProcedure={setShowToothProcedure}
                                setCurrentTooth={setCurrentTooth}
                                currentTooth={currentTooth}
                            />
                        )}

                        {activeTab === "report" && (
                            <Report patientDetails={patientDetails} />
                        )}

                        {activeTab === "medicine" && (
                            <MedicineTab
                                examinationMedicine={examinationMedicine}
                                setShowAddMedicine={setShowAddMedicine}
                                setSelectedMedicine={setSelectedMedicine}
                                getExaminationMedicine={getExaminationMedicine}
                            />
                        )}

                        {activeTab === "analytics" && (
                            <PatientAnalytics
                                toothFinding={filteredToothFinding}
                                conditions={conditions}
                                treatment={treatment}
                                tooth={tooth}
                            />
                        )}


                </div>

                {activeTab === "treatment" && (
                    <>
                        <PenandaWarna
                            treatment={treatment}
                            type="treatment"
                        />

                        <Tretment
                            toothFinding={filteredToothFinding}
                            laodToothFinding={laodToothFinding}
                            setShowUpdateToothProcedure={setShowUpdateToothProcedure}
                            setCurrentToothFinding={setCurrentToothFinding}
                        />
                    </>
                )}

                {activeTab === "condition" && (
                    <>
                        <PenandaWarna
                            conditions={conditions}
                            type="condition"
                        />

                        <Condition
                            toothFinding={filteredToothFinding}
                            laodToothFinding={laodToothFinding}
                            setShowUpdateToothCondition={setShowUpdateToothCondition}
                            setCurrentToothFinding={setCurrentToothFinding}
                        />
                    </>
                )}

            </div>
        </MainLayout>
    );
};

export default Examination;
