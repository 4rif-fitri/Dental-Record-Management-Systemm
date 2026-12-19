
import React from "react";

const TreatmentModal = ({
                            selectedProcedure,
                            closeModal,
                            handleChange,
                            procedureTypes,
                            conditions,
                            isSaving,
                            handleSubmit,
                            form
                        }) => {

    const updateField = (name, value) => {
        handleChange({
            target: { name, value }
        });
    };

    const handleColorChange = (e) => {
        updateField("color", "Custom");
        updateField("color_code", e.target.value);
    };

    const validHex = /^#[0-9A-Fa-f]{6}$/.test(form.color_code);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-black bg-white shadow-[4px_4px_0px_#000]">

                {/* HEADER */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black bg-white px-6 py-4">
                    <h2 className="text-2xl font-black text-black">
                        {selectedProcedure ? "Update Treatment" : "Add Treatment"}
                    </h2>

                    <button
                        type="button"
                        onClick={closeModal}
                        disabled={isSaving}
                        className="text-2xl font-bold text-black hover:text-red-600"
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">

                    {/* TREATMENT CODE */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-black">
                            Treatment Code
                        </label>
                        <input
                            type="text"
                            name="procedure_code"
                            value={form.procedure_code}
                            onChange={handleChange}
                            placeholder="Enter treatment code"
                            required
                            className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black"
                        />
                    </div>

                    {/* TREATMENT NAME */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-black">
                            Treatment Name
                        </label>
                        <input
                            type="text"
                            name="procedure_name"
                            value={form.procedure_name}
                            onChange={handleChange}
                            placeholder="Enter treatment name"
                            required
                            className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black"
                        />
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-black">
                            Description
                        </label>
                        <textarea
                            name="procedure_description"
                            value={form.procedure_description}
                            onChange={handleChange}
                            placeholder="Enter treatment description"
                            rows={3}
                            className="w-full resize-none border border-black bg-white px-3 py-2.5 text-sm text-black"
                        />
                    </div>

                    {/* TREATMENT TYPE */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-black">
                            Treatment Type
                        </label>
                        <select
                            name="procedure_type"
                            value={form.procedure_type}
                            onChange={handleChange}
                            required
                            className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black"
                        >
                            {procedureTypes.map(type => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* CONDITION */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-black">
                            Associated Condition
                        </label>

                        <select
                            name="condition_id"
                            value={form.condition_id ?? ""}
                            onChange={handleChange}
                            className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black"
                        >
                            <option value="">No specific condition</option>

                            {conditions.map(condition => (
                                <option
                                    key={condition.id}
                                    value={condition.id}
                                >
                                    {condition.condition_name}
                                </option>
                            ))}
                        </select>

                        <p className="mt-1 text-xs text-gray-500">
                            Select the dental condition associated with this treatment.
                        </p>
                    </div>

                    {/* TREATMENT FEE */}
                    <div>
                        <label className="mb-2 block text-sm font-bold text-black">
                            Treatment Fee (RM)
                        </label>

                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-black">
                                RM
                            </span>

                            <input
                                type="number"
                                name="fee"
                                value={form.fee ?? ""}
                                onChange={handleChange}
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                required
                                className="w-full border border-black bg-white py-2.5 pl-12 pr-3 text-sm text-black"
                            />
                        </div>
                    </div>

                    {/* CUSTOM COLOR */}
                    <div className="space-y-3">
                        <label className="block text-sm font-bold text-black">
                            Custom Color
                        </label>

                        <input
                            type="color"
                            value={validHex ? form.color_code : "#3B82F6"}
                            onChange={handleColorChange}
                            className="h-10 w-full cursor-pointer border border-black bg-white p-1"
                        />
                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-end gap-3 border-t border-black pt-4">

                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={isSaving}
                            className="border border-black bg-[#f1f0f5] px-5 py-2.5 text-sm font-bold text-black shadow-[2px_2px_0px_#000]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSaving || !validHex}
                            className="border border-black bg-[#c5f36a] px-5 py-2.5 text-sm font-black text-black shadow-[2px_2px_0px_#000] disabled:opacity-50"
                        >
                            {isSaving
                                ? "Saving..."
                                : selectedProcedure
                                    ? "Update Treatment"
                                    : "Add Treatment"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
};

export default TreatmentModal;
