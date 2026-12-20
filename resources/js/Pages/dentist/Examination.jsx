
import React, { useEffect, useState } from "react";
import MainLayout from "../../layout/mainLayout";
import { route } from "ziggy-js";
import api from "@/lib/axios.js";
import { usePage } from "@inertiajs/react";

import PatientAnalytics from "@/components/tabs/PatientAnalytics.jsx";
import PageTitle from "@/components/atom/PageTitle";
import TabsHeader from "@/components/molecules/Examination/TabsHeader.jsx";
import PatientDetails from "@/components/tabs/PatientDetailsTab.jsx";

import _condotionTab from "@/components/_exam/_tabs/_condotionTab.jsx";
import _treatmentTab from "@/components/_exam/_tabs/_treatmentTab.jsx";

import Tretment from "@/components/tabs/TretmentTab";
import Condition from "@/components/tabs/Condition.jsx";

import _treatmentModal from "@/components/_exam/_modal/_treatmentModal.jsx";
import _updateTreatmentModal from "@/components/_exam/_modal/_updateTreatmentModal.jsx";
import _conditionModal from "@/components/_exam/_modal/_conditionModal.jsx";
import _updateConditionModal from "@/components/_exam/_modal/_updateConditionModal.jsx";

import PenandaWarna from "@/components/molecules/Examination/PenandaWarna.jsx";
import LoadingPage from "@/components/atom/LoadingPage.jsx";

import MedicineModal from "@/components/modal/MedicineModal";
import MedicineTab from "@/components/tabs/MedicineTab.jsx";

import DentalChart3D from "@/components/tabs/DentalChart3D.jsx";
import Report from "@/components/modal/Report.jsx";

import "./examination-print.css";

const Examination = () => {
    const { auth } = usePage().props;

    // =====================================
    // MAIN TABS
    // =====================================

    const linkTabs = [
        { text: "patient", label: "Patient Details" },
        { text: "condition", label: "Condition" },
        { text: "treatment", label: "Treatment" },
        { text: "analytics", label: "Analytics" },
        { text: "report", label: "Report" },
    ];

    const conditionTab = [
        { text: "2D", label: "2D" },
        { text: "3D", label: "3D" },
    ];

    const [activeTab, setActiveTab] = useState("patient");
    const [conditionStatus, setConditionStatus] = useState("2D");

    // =====================================
    // ANALYTICS TABS
    // =====================================

    const [activeAnalyticsTab, setActiveAnalyticsTab] =
        useState("summary");

    // =====================================
    // PATIENT STATES
    // =====================================

    const [patientDetails, setPatientDetails] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    const isSigned = Boolean(patientDetails?.consent_sign_url);

    // =====================================
    // EXAMINATION STATES
    // =====================================

    const [toothFinding, setToothFinding] = useState([]);

    const [showUpdateToothProcedure, setShowUpdateToothProcedure] =
        useState(false);

    const [currentToothFinding, setCurrentToothFinding] =
        useState(null);

    const [showToothProcedure, setShowToothProcedure] =
        useState(false);

    const [currentTooth, setCurrentTooth] = useState(null);

    const [conditions, setConditions] = useState([]);
    const [treatment, setTreatment] = useState([]);
    const [surfaces, setSurfaces] = useState([]);
    const [surfaceCondition, setSurfaceCondition] = useState([]);

    // =====================================
    // MEDICINE STATES
    // =====================================

    const [medicines, setMedicines] = useState([]);
    const [tooth, setTooth] = useState([]);
    const [examinationMedicine, setExaminationMedicine] =
        useState([]);

    const [showAddMedicine, setShowAddMedicine] = useState(false);
    const [selectedMedicine, setSelectedMedicine] = useState(null);

    // =====================================
    // CONDITION STATES
    // =====================================

    const [showToothCondition, setShowToothCondition] =
        useState(false);

    const [showUpdateToothCondition, setShowUpdateToothCondition] =
        useState(false);

    // =====================================
    // YEAR FILTER
    // =====================================

    const [selectedYear, setSelectedYear] = useState("all");

    // =====================================
    // GET PATIENT ID FROM URL
    // =====================================

    const getPatientId = () => {
        return window.location.pathname.split("/").pop();
    };

    // =====================================
    // AVAILABLE YEARS
    // =====================================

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

    // =====================================
    // FILTER TOOTH FINDING BY YEAR
    // =====================================

    const filteredToothFinding =
        selectedYear === "all"
            ? toothFinding
            : toothFinding.filter((finding) => {
                if (!finding.created_at) return false;

                const year = String(finding.created_at).substring(0, 4);

                return year === String(selectedYear);
            });

    // =====================================
    // PRINT EXAMINATION
    // =====================================

    const handlePrint = () => {
        window.print();
    };

    // =====================================
    // LOAD TOOTH FINDING
    // =====================================

    const laodToothFinding = async () => {
        try {
            const id = getPatientId();

            const response = await api.get(
                route("getFindingByPatientId", { id })
            );

            setToothFinding(response.data ?? []);
        } catch (error) {
            console.error(
                "Error loading tooth finding:",
                error.response?.data || error.message
            );
        }
    };

    // =====================================
    // LOAD EXAMINATION MEDICINE
    // =====================================

    const getExaminationMedicine = async () => {
        try {
            const id = getPatientId();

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

    // =====================================
    // SELECT TOOTH FOR TREATMENT
    // =====================================

    const handleToothSelect = (toothNumber) => {
        const selectedTooth = tooth.find(
            (item) =>
                String(item.tooth_number) === String(toothNumber)
        );

        if (!selectedTooth) {
            console.log("Tooth not found:", toothNumber);
            return;
        }

        setCurrentTooth(selectedTooth);
        setShowToothProcedure(true);
    };

    // =====================================
    // FETCH ALL EXAMINATION DATA
    // =====================================

    const fetchData = async () => {
        try {
            setIsLoading(true);

            const id = getPatientId();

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
                api.get(
                    route("getExaminationMedicineByPatientId", { id })
                ),
                api.get(route("getAllSurfaceCondition")),
            ]);

            setPatientDetails(patientResponse.data);

            setConditions(conditionResponse.data ?? []);
            setTreatment(procedureResponse.data ?? []);
            setSurfaces(surfaceResponse.data ?? []);
            setMedicines(medicineResponse.data ?? []);

            setToothFinding(toothFindingResponse.data ?? []);
            setTooth(toothResponse.data ?? []);

            setExaminationMedicine(
                examinationMedicineResponse.data ?? []
            );

            setSurfaceCondition(surfaceConditionResponse.data ?? []);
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

    // =====================================
    // RETURN
    // =====================================

    return (
        <MainLayout>
            {isLoading && <LoadingPage />}

            {/* MEDICINE MODAL */}
            {showAddMedicine && (
                <MedicineModal
                    medicines={medicines}
                    setShowAddMedicine={setShowAddMedicine}
                    patientDetails={patientDetails}
                    getExaminationMedicine={getExaminationMedicine}
                    selectedMedicine={selectedMedicine}
                />
            )}

            {/* TREATMENT MODAL */}
            {showToothProcedure && (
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
            )}

            {/* UPDATE TREATMENT MODAL */}
            {showUpdateToothProcedure && (
                <_updateTreatmentModal
                    setShowUpdateToothProcedure={
                        setShowUpdateToothProcedure
                    }
                    currentToothFinding={currentToothFinding}
                    conditions={conditions}
                    treatment={treatment}
                    surfaces={surfaces}
                    laodToothFinding={laodToothFinding}
                />
            )}

            {/* CONDITION MODAL */}
            {showToothCondition && (
                <_conditionModal
                    laodToothFinding={laodToothFinding}
                    patientDetails={patientDetails}
                    setShowToothCondition={setShowToothCondition}
                    currentTooth={currentTooth}
                    setCurrentTooth={setCurrentTooth}
                    conditions={conditions}
                    surfaces={surfaces}
                />
            )}

            {/* UPDATE CONDITION MODAL */}
            {showUpdateToothCondition && (
                <_updateConditionModal
                    setShowUpdateToothCondition={
                        setShowUpdateToothCondition
                    }
                    currentToothFinding={currentToothFinding}
                    conditions={conditions}
                    surfaces={surfaces}
                    laodToothFinding={laodToothFinding}
                />
            )}

            {/* PRINT AREA */}
            <div className="w-full h-auto rounded-xl border border-gray-300 bg-white p-3 sm:p-4 text-black print-container">

                {/* PAGE TITLE */}
                <div className="flex justify-between items-center examination-heading">
                    <PageTitle title="Patients Examination" />
                </div>

                <div className="mb-2 p-4 flex flex-col gap-2 rounded-lg">

                    {/* MAIN TABS */}
                    <div className="no-print">
                        <TabsHeader
                            setActiveTab={setActiveTab}
                            linkTabs={linkTabs}
                            activeTab={activeTab}
                        />
                    </div>

                    {/* CONDITION 2D / 3D */}
                    {activeTab === "condition" && (
                        <div className="mb-4 grid grid-cols-2 items-center gap-2 no-print">
                            {conditionTab.map((tab) => (
                                <button
                                    key={tab.text}
                                    type="button"
                                    onClick={() =>
                                        setConditionStatus(tab.label)
                                    }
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
                    )}

                    {/* ANALYTICS */}
                    {activeTab === "analytics" && (
                        <>
                            {/* ANALYTICS SUB TABS */}
                            <div className="no-print grid grid-cols-2 gap-2 border-b border-black pb-3">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveAnalyticsTab("summary")
                                    }
                                    className={`border border-black px-4 py-3 text-sm font-bold shadow-[2px_2px_0px_#000] transition ${
                                        activeAnalyticsTab === "summary"
                                            ? "bg-[#c5f36a] text-black"
                                            : "bg-white text-black hover:bg-[#f1f0f5]"
                                    }`}
                                >
                                    Summary
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveAnalyticsTab("tooth")
                                    }
                                    className={`border border-black px-4 py-3 text-sm font-bold shadow-[2px_2px_0px_#000] transition ${
                                        activeAnalyticsTab === "tooth"
                                            ? "bg-[#c5f36a] text-black"
                                            : "bg-white text-black hover:bg-[#f1f0f5]"
                                    }`}
                                >
                                    Tooth Summary
                                </button>
                            </div>
                        </>
                    )}

                    {/* YEAR FILTER */}
                    {(activeTab === "condition" ||
                        activeTab === "treatment" ||
                        activeTab === "analytics") && (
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
                                onChange={(e) =>
                                    setSelectedYear(e.target.value)
                                }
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

                    {activeTab === "analytics" && (
                        <PatientAnalytics
                            toothFinding={filteredToothFinding}
                            conditions={conditions}
                            treatment={treatment}
                            tooth={tooth}
                            activeAnalyticsTab={activeAnalyticsTab}
                        />
                    )}

                    {/* TAB CONTENT */}
                    <div className="w-full h-auto bg-white rounded mt-2 print-tab-content">

                        {/* PATIENT DETAILS */}
                        {activeTab === "patient" && (
                            <PatientDetails
                                patientDetails={patientDetails}
                                isSigned={isSigned}
                            />
                        )}

                        {/* CONDITION */}
                        {activeTab === "condition" && (
                            <>
                                {conditionStatus === "2D" && (
                                    <div className="condition-print-content">
                                        <_condotionTab
                                            toothFinding={filteredToothFinding}
                                            setShowToothCondition={
                                                setShowToothCondition
                                            }
                                            setCurrentTooth={setCurrentTooth}
                                            currentTooth={currentTooth}
                                        />
                                    </div>
                                )}

                                {conditionStatus === "3D" && (
                                    <div className="condition-print-content">
                                        <DentalChart3D
                                            toothFinding={filteredToothFinding}
                                            onSelect={handleToothSelect}
                                        />
                                    </div>
                                )}
                            </>
                        )}

                        {/* TREATMENT */}
                        {activeTab === "treatment" && (
                            <_treatmentTab
                                toothFinding={filteredToothFinding}
                                setShowToothProcedure={setShowToothProcedure}
                                setCurrentTooth={setCurrentTooth}
                                currentTooth={currentTooth}
                            />
                        )}

                        {/* REPORT */}
                        {activeTab === "report" && (
                            <Report
                                patientDetails={patientDetails}
                            />
                        )}

                        {/* MEDICINE */}
                        {activeTab === "medicine" && (
                            <MedicineTab
                                examinationMedicine={examinationMedicine}
                                setShowAddMedicine={setShowAddMedicine}
                                setSelectedMedicine={setSelectedMedicine}
                                getExaminationMedicine={getExaminationMedicine}
                            />
                        )}
                    </div>
                </div>

                {/* TREATMENT RECORDS */}
                {activeTab === "treatment" && (
                    <>
                        <PenandaWarna
                            treatment={treatment}
                            type="treatment"
                        />

                        <Tretment
                            toothFinding={filteredToothFinding}
                            laodToothFinding={laodToothFinding}
                            setShowUpdateToothProcedure={
                                setShowUpdateToothProcedure
                            }
                            setCurrentToothFinding={setCurrentToothFinding}
                        />
                    </>
                )}

                {/* CONDITION LEGEND + RECORDS */}
                {activeTab === "condition" && (
                    <>
                        <div className="condition-legend-print">
                            <PenandaWarna
                                conditions={conditions}
                                type="condition"
                            />
                        </div>

                        <div className="condition-record-print">
                            <Condition
                                toothFinding={filteredToothFinding}
                                laodToothFinding={laodToothFinding}
                                setShowUpdateToothCondition={
                                    setShowUpdateToothCondition
                                }
                                setCurrentToothFinding={setCurrentToothFinding}
                            />
                        </div>
                    </>
                )}
            </div>
        </MainLayout>
    );
};

export default Examination;
