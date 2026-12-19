
import React, { useEffect, useMemo, useState } from "react";

import MainLayout from "@/layout/MainLayout.jsx";
import PageTitle from "@/components/atom/PageTitle.jsx";
import TreatmentModal from "@/components/modal/TreatmentModal.jsx";
import Notreatmentsfound from "@/components/molecules/Treatment/NoTreamentsFound.jsx";
import Loadingtreatment from "@/components/molecules/Treatment/LoadingTreatment.jsx";
import ContentTreatment from "@/components/molecules/Treatment/ContentTreatment.jsx";

import api from "@/lib/axios.js";
import { route } from "ziggy-js";
import Swal from "sweetalert2";

const initialForm = {
    procedure_code: "",
    procedure_name: "",
    procedure_description: "",
    procedure_type: "Restorative",
    condition_id: "",
    color: "Custom",
    color_code: "#3B82F6",
    fee: 0,
};

const procedureTypes = [
    "Restorative",
    "Surgical",
    "Preventive",
    "Endodontic",
    "Periodontic",
    "Prosthodontic",
    "Orthodontic",
    "Observation",
];

const colorPalette = [
    { name: "Red", hex: "#EF4444" },
    { name: "Blue", hex: "#3B82F6" },
    { name: "Green", hex: "#10B981" },
    { name: "Yellow", hex: "#EAB308" },
    { name: "Purple", hex: "#A855F7" },
    { name: "Pink", hex: "#EC4899" },
    { name: "Orange", hex: "#F97316" },
    { name: "Gray", hex: "#6B7280" },
    { name: "Teal", hex: "#14B8A6" },
    { name: "Indigo", hex: "#6366F1" },
    { name: "Cyan", hex: "#06B6D4" },
    { name: "Lime", hex: "#84CC16" },
];

const Treatments = () => {
    const [procedures, setProcedures] = useState([]);
    const [search, setSearch] = useState("");
    const [conditions, setConditions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [selectedProcedure, setSelectedProcedure] = useState(null);

    const [form, setForm] = useState(initialForm);

    // GET ALL PROCEDURES
    const fetchProcedures = async () => {
        try {
            setIsLoading(true);

            const response = await api.get(
                route("getAllProcedure")
            );

            const result = response.data?.data ?? response.data;

            setProcedures(Array.isArray(result) ? result : []);

        } catch (error) {
            console.error(
                "Load procedures error:",
                error.response?.data || error.message
            );

            Swal.fire({
                icon: "error",
                title: "Unable to load treatments",
                text: error.response?.data?.message ||
                    "Something went wrong.",
            });

        } finally {
            setIsLoading(false);
        }
    };

    const fetchConditions = async () => {
        try {
            const response = await api.get(
                route("getAllCondition")
            );

            const result = response.data?.data ?? response.data;

            setConditions(Array.isArray(result) ? result : []);

        } catch (error) {
            console.error(
                "Load conditions error:",
                error.response?.data || error.message
            );

            Swal.fire({
                icon: "error",
                title: "Unable to load conditions",
                text: error.response?.data?.message ||
                    "Something went wrong.",
            });
        }
    };

    useEffect(() => {
        fetchProcedures();
        fetchConditions();
    }, []);

    // SEARCH
    const filteredProcedures = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        return procedures.filter((item) => {
            return (
                item.procedure_code?.toLowerCase().includes(keyword) ||
                item.procedure_name?.toLowerCase().includes(keyword) ||
                item.procedure_description?.toLowerCase().includes(keyword) ||
                item.procedure_type?.toLowerCase().includes(keyword)
            );
        });

    }, [procedures, search]);

    // HANDLE INPUT
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // CREATE
    const handleCreate = () => {
        setSelectedProcedure(null);
        setForm({ ...initialForm });
        setShowModal(true);
    };

    const handleEdit = (procedure) => {
        setSelectedProcedure(procedure);

        setForm({
            procedure_code: procedure.procedure_code || "",
            procedure_name: procedure.procedure_name || "",
            procedure_description: procedure.procedure_description || "",
            procedure_type: procedure.procedure_type || "Restorative",
            condition_id: procedure.condition_id ?? "",
            color: procedure.color || "Custom",
            color_code: procedure.color_code || "#3B82F6",
            fee: procedure.fee ?? 0,
        });

        setShowModal(true);
    };

    // CLOSE MODAL
    const closeModal = () => {
        if (isSaving) return;

        setShowModal(false);
        setSelectedProcedure(null);
        setForm({ ...initialForm });
    };

    // CREATE / UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!/^#[0-9A-Fa-f]{6}$/.test(form.color_code)) {
            Swal.fire({
                icon: "warning",
                title: "Invalid Color",
                text: "Please select a valid HEX color.",
            });
            return;
        }

        try {
            setIsSaving(true);

            const payload = {
                ...form,
                procedure_code: form.procedure_code.trim(),
                procedure_name: form.procedure_name.trim(),
                condition_id: form.condition_id || null,
                color_code: form.color_code.toUpperCase(),
                fee: Number(form.fee || 0),
            };

            const isUpdate = Boolean(selectedProcedure);

            if (isUpdate) {
                await api.put(
                    route("updateProcedure", {
                        id: selectedProcedure.id
                    }),
                    payload
                );

            } else {
                await api.post(
                    route("createProcedure"),
                    payload
                );
            }

            setShowModal(false);
            setSelectedProcedure(null);
            setForm({ ...initialForm });

            await fetchProcedures();

            await Swal.fire({
                icon: "success",
                title: isUpdate ? "Updated!" : "Created!",
                text: isUpdate
                    ? "Treatment updated successfully."
                    : "New treatment created successfully.",
                timer: 1500,
                showConfirmButton: false,
            });

        } catch (error) {
            console.error(
                "Save procedure error:",
                error.response?.data || error.message
            );

            const errors = error.response?.data?.errors;

            Swal.fire({
                icon: "error",
                title: "Failed to save",
                text: errors
                    ? Object.values(errors).flat().join("\n")
                    : error.response?.data?.message ||
                    "Unable to save treatment.",
            });

        } finally {
            setIsSaving(false);
        }
    };

    // DELETE
    const handleDelete = async (procedure) => {
        const result = await Swal.fire({
            title: "Delete Treatment?",
            text: `Are you sure you want to delete "${procedure.procedure_name}"?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#DC2626",
            cancelButtonColor: "#6B7280",
            confirmButtonText: "Yes, delete it",
            cancelButtonText: "Cancel",
        });

        if (!result.isConfirmed) return;

        try {
            await api.delete(
                route("deleteProcedure", {
                    id: procedure.id
                })
            );

            setProcedures(prev =>
                prev.filter(item => item.id !== procedure.id)
            );

            Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Treatment deleted successfully.",
                timer: 1500,
                showConfirmButton: false,
            });

        } catch (error) {
            console.error(
                "Delete procedure error:",
                error.response?.data || error.message
            );

            Swal.fire({
                icon: "error",
                title: "Delete failed",
                text: error.response?.data?.message ||
                    "Unable to delete treatment. It may be used in existing dental records.",
            });
        }
    };

    return (
        <MainLayout>
            <div className="w-full min-h-87.5 border border-black bg-white p-3 text-black shadow-[2px_2px_0px_#000] sm:p-4">

                <PageTitle title="Treatments" />

                {/* SEARCH & ADD */}
                <div className="mt-5 mb-5 flex flex-col justify-between gap-3 sm:flex-row">

                    <div className="relative w-full">
                        <input
                            type="text"
                            placeholder="Search treatment..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-black bg-white px-4 py-2.5 text-sm text-black outline-none placeholder:text-gray-400 focus:bg-[#f1f0f5]"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleCreate}
                        className="border border-black bg-[#c5f36a] px-4 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
                    >
                        + Add Treatment
                    </button>

                </div>

                {/* TABLE */}
                <div className="overflow-x-auto border border-black">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-[#f1f0f5] text-xs font-black uppercase text-black">
                        <tr>
                            <th className="border-b border-black px-5 py-4">No.</th>
                            <th className="border-b border-black px-5 py-4">Color</th>
                            <th className="border-b border-black px-5 py-4">Treatment Code</th>
                            <th className="border-b border-black px-5 py-4">Treatment Name</th>
                            <th className="border-b border-black px-5 py-4">Type</th>
                            <th className="border-b border-black px-5 py-4">Fee (RM)</th>
                            <th className="border-b border-black px-5 py-4 text-center">Actions</th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200">

                        {isLoading ? (
                            <Loadingtreatment />
                        ) : filteredProcedures.length === 0 ? (
                            <Notreatmentsfound />
                        ) : (
                            filteredProcedures.map((procedure, index) => (
                                <ContentTreatment
                                    key={procedure.id}
                                    index={index}
                                    procedure={procedure}
                                    handleEdit={handleEdit}
                                    handleDelete={handleDelete}
                                />
                            ))
                        )}

                        </tbody>

                    </table>

                </div>

                {/* MODAL */}
                {showModal && (
                    <TreatmentModal
                        selectedProcedure={selectedProcedure}
                        closeModal={closeModal}
                        handleChange={handleChange}
                        procedureTypes={procedureTypes}
                        conditions={conditions}
                        isSaving={isSaving}
                        handleSubmit={handleSubmit}
                        form={form}
                    />
                )}

            </div>
        </MainLayout>
    );
};

export default Treatments;
