import React, {useEffect, useState} from "react";
import MainLayout from "../../layout/mainLayout";
import {route} from "ziggy-js";
import {usePage} from "@inertiajs/react";
import api from "@/lib/axios.js";
import PatientDetails from "@/components/tabs/PatientDetailsTab";
import DentalChart2D from "@/components/tabs/DentalChart2DTab";
import DentalChart3D from "@/components/tabs/DentalChart3D";
import Tretment from "@/components/tabs/TretmentTab";
import Medicine from "@/components/modal/MedicineModal";
import ToothProcedure from "@/components/modal/ToothRecordModal";
import PageTitle from "@/components/atom/PageTitle";
import TabsHeader from "@/components/molecules/Examination/TabsHeader.jsx";
import UpdateToothProcedure from "@/components/modal/UpdateToothRecordModal.jsx";
import MedicineTab from "@/components/tabs/MedicineTab.jsx";
import PenandaWarna from "@/components/molecules/Examination/PenandaWarna.jsx";
import LoadingPage from "@/components/atom/LoadingPage.jsx";
import ToothConditionTab from "@/components/tabs/ToothConditionTab.jsx";
import ToothRecordConditionModal from "@/components/modal/ToothRecordConditionModal.jsx";

const Examination = () => {

    const { auth } = usePage().props;
    const currentRole = auth?.user?.role;

    let linkTabs = [
        { text: "patient", label: "Patient Details" },
        { text: "ToothCondition", label: "Condition" },
        { text: "chart", label: "Treatment" },
        { text: "3d", label: "3D" },
        { text: "medicine", label: "Medicine" },
    ];

    const [activeTab, setActiveTab] = useState(currentRole === "Dentist" ? "patient" : "patient");
    const [patientDetails, setPatientDetails] = useState("");
    const [conditions, setConditions] = useState([]);
    const [treatment, setTreatment] = useState([]);
    const [surfaces, setSurfaces] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [toothFinding, setToothFinding] = useState([]);
    const [tooth, setTooth] = useState([]);
    const [examinationMedicine, setExaminationMedicine] = useState([])
    const [surfaceCondition, setSurfaceCondition] = useState([])
    const [showToothProcedure, setShowToothProcedure] = useState(false);
    const [showUpdateToothProcedure, setShowUpdateToothProcedure] = useState(false);
    const [showAddMedicine, setShowAddMedicine] = useState(false);
    const [currentTooth, setCurrentTooth] = useState(null);
    const [currentToothFinding, setCurrentToothFinding] = useState(null);
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [isLoading, setIsLoading] = useState(true);
    const [showToothRecordCondition, setshowToothRecordCondition] = useState(false)

    const laodToothFinding = async () => {
        try {
            const id = window.location.pathname.split('/').pop();

            const response = await api.get(
                route("getFindingByPatientId", { id })
            );

            setToothFinding(response.data);

        } catch (error) {
            console.log(error);
        }
    }

    const filteredToothFinding = activeFilter === "ALL"
        ? toothFinding : toothFinding.filter(item => item.status === activeFilter);

    const getExaminationMedicine = async () => {
        try {
            const id = window.location.pathname.split('/').pop();

            const response = await api.get(
                route('getExaminationMedicineByPatientId', { id })
            );

            setExaminationMedicine(response.data ?? []);

        } catch (error) {
            console.error(
                "Error loading medicine:",
                error.response?.data || error.message
            );
        }
    };

    const fetchData = async () => {
        try {
            setIsLoading(true);

            const id = window.location.pathname.split('/').pop();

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

                api.get(route('getPatientById', { id })),
                api.get(route('getAllCondition')),
                api.get(route('getAllProcedure')),
                api.get(route('getAllSurface')),
                api.get(route('getAllMedicine')),
                api.get(route('getFindingByPatientId', { id })),
                api.get(route('getAllTooth')),
                api.get(route('getExaminationMedicineByPatientId', { id })),
                api.get(route('getAllSurfaceCondition')),

            ]);

            setPatientDetails(patientResponse.data);
            setConditions(conditionResponse.data);
            setTreatment(procedureResponse.data);
            setSurfaces(surfaceResponse.data);
            setMedicines(medicineResponse.data);
            setToothFinding(toothFindingResponse.data);
            setTooth(toothResponse.data);
            setExaminationMedicine(examinationMedicineResponse.data ?? []);
            setSurfaceCondition(surfaceConditionResponse.data)

        } catch (error) {

            console.error(
                "Error fetching examination data:",
                error.response?.data || error.message
            );

        } finally {
            setIsLoading(false);
        }
    };

    const handleToothSelect = (toothNumber) => {

        const selectedTooth = tooth.find(item =>
            String(item.tooth_number) === String(toothNumber)
        );

        if (!selectedTooth) {
            console.log("Tooth not found:", toothNumber);
            return;
        }

        setCurrentTooth(selectedTooth);
        setShowToothProcedure(true);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const isSigned = Boolean(patientDetails?.consent_sign_url);

    return (
        <MainLayout>

            {isLoading && <LoadingPage />}

            {showAddMedicine &&
                <Medicine
                    medicines={medicines}
                    setShowAddMedicine={setShowAddMedicine}
                    patientDetails={patientDetails}
                    getExaminationMedicine={getExaminationMedicine}
                    selectedMedicine={selectedMedicine}
                />
            }

            {showToothRecordCondition &&
                <ToothRecordConditionModal
                    setShowToothProcedure={setshowToothRecordCondition}
                    currentTooth={currentTooth}
                    setCurrentTooth={setCurrentTooth}
                    conditions={conditions}
                    treatment={treatment}
                    surfaces={surfaces}
                    patientDetails={patientDetails}
                    laodToothFinding={laodToothFinding}
                    surfaceCondition={surfaceCondition}
                />
            }

            {showToothProcedure &&
                <ToothProcedure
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
            }

            {showUpdateToothProcedure &&
                <UpdateToothProcedure
                    setShowUpdateToothProcedure={setShowUpdateToothProcedure}
                    currentToothFinding={currentToothFinding}
                    conditions={conditions}
                    treatment={treatment}
                    surfaces={surfaces}
                    laodToothFinding={laodToothFinding}
                    surfaceCondition={surfaceCondition}
                    currentTooth={currentTooth}
                />
            }

            <div className="w-full h-auto rounded-xl border border-gray-300 bg-white p-3 sm:p-4 text-black">
                <PageTitle title={"Patients Examination"}/>

                <div className="mb-2 p-4 flex flex-col gap-2 rounded-lg">
                   <TabsHeader setActiveTab={setActiveTab} linkTabs={linkTabs} activeTab={activeTab} />

                    {(activeTab === "chart" || activeTab === "3d") && (
                        <div className="flex items-center gap-3 mt-3 border-t pt-3">

                            <label className="font-semibold">
                                Filter:
                            </label>

                            <select
                                className="select select-bordered w-full max-w-xs"
                                value={activeFilter}
                                onChange={(e) => setActiveFilter(e.target.value)}
                            >
                                <option value="ALL">All Status</option>
                                <option value="Planning">Planning</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>

                        </div>
                    )}

                    <div className="w-full h-auto bg-white rounded mt-2">
                        {activeTab === "patient" &&
                            <PatientDetails
                                patientDetails={patientDetails}
                                isSigned={isSigned}
                            />
                        }

                        {activeTab === "ToothCondition" &&
                            <ToothConditionTab
                                setShowToothProcedure={setshowToothRecordCondition}
                                setCurrentTooth={setCurrentTooth}
                                currentTooth={currentTooth}
                                toothFinding={filteredToothFinding}
                            />
                        }

                        {activeTab === "chart" &&
                            <DentalChart2D
                                setShowToothProcedure={setShowToothProcedure}
                                setCurrentTooth={setCurrentTooth}
                                currentTooth={currentTooth}
                                toothFinding={filteredToothFinding}
                            />
                        }

                        {activeTab === "3d" &&
                            <DentalChart3D
                                toothFinding={filteredToothFinding}
                                onSelect={handleToothSelect}
                            />
                        }

                        {activeTab === "medicine" &&
                            <MedicineTab
                                examinationMedicine={examinationMedicine}
                                setShowAddMedicine={setShowAddMedicine}
                                setSelectedMedicine={setSelectedMedicine}
                                getExaminationMedicine={getExaminationMedicine}
                            />
                        }

                    </div>

                    {activeTab === "chart" || activeTab === "3d"  ? <PenandaWarna conditions={conditions} /> : "" }
                    {activeTab === "ToothCondition" ? <PenandaWarna conditions={conditions} /> : "" }

                </div>

                {activeTab === "chart" || activeTab === "3d" ?
                    <Tretment
                        toothFinding={filteredToothFinding}
                        laodToothFinding={laodToothFinding}
                        setShowUpdateToothProcedure={setShowUpdateToothProcedure}
                        setCurrentToothFinding={setCurrentToothFinding}
                    />
                    : "" }
            </div>
        </MainLayout>
    );
};

export default Examination;
