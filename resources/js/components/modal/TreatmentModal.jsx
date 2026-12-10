
import React from "react";

const TreatmentModal = ({
                            selectedProcedure,
                            closeModal,
                            handleChange,
                            procedureTypes,
                            colorPalette,
                            isSaving,
                            handleSubmit,
                            form
                        }) => {

    const updateField = (name, value) => {
        handleChange({
            target: {
                name,
                value
            }
        });
    };

    const handlePaletteSelect = (item) => {
        updateField("color", item.name);
        updateField("color_code", item.hex);
    };

    const handleHexChange = (value) => {
        updateField("color_code", value);

        if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
            const matched = colorPalette.find(
                item => item.hex.toLowerCase() === value.toLowerCase()
            );

            updateField("color", matched?.name || "Custom");
        }
    };

    const validHex = /^#[0-9A-Fa-f]{6}$/.test(form.color_code);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl">

                {/* HEADER */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">

                    <h2 className="text-2xl font-bold text-gray-900">
                        {selectedProcedure
                            ? "Update Treatment"
                            : "Add Treatment"}
                    </h2>

                    <button
                        type="button"
                        onClick={closeModal}
                        disabled={isSaving}
                        className="text-2xl text-gray-400 hover:text-gray-700"
                    >
                        &times;
                    </button>

                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-5 p-6">

                    {/* TREATMENT CODE */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Treatment Code
                        </label>

                        <input
                            type="text"
                            name="procedure_code"
                            value={form.procedure_code}
                            onChange={handleChange}
                            placeholder="Enter treatment code"
                            required
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* TREATMENT NAME */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Treatment Name
                        </label>

                        <input
                            type="text"
                            name="procedure_name"
                            value={form.procedure_name}
                            onChange={handleChange}
                            placeholder="Enter treatment name"
                            required
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Description
                        </label>

                        <textarea
                            name="procedure_description"
                            value={form.procedure_description}
                            onChange={handleChange}
                            placeholder="Enter treatment description"
                            rows={3}
                            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* TREATMENT TYPE */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Treatment Type
                        </label>

                        <select
                            name="procedure_type"
                            value={form.procedure_type}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {procedureTypes.map(type => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>


                    {/* TREATMENT FEE */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Treatment Fee (RM)
                        </label>

                        <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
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
                                className="w-full rounded-lg border border-gray-300 py-2.5 pl-12 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>


                    {/* COLOR SELECTION */}
                    <div className="space-y-3">

                        <label className="block text-sm font-medium text-gray-700">
                            Select Color
                        </label>

                        <div className="grid grid-cols-6 gap-3">

                            {colorPalette.map(item => (

                                <button
                                    key={item.hex}
                                    type="button"
                                    title={item.name}
                                    onClick={() => handlePaletteSelect(item)}
                                    className={`h-14 rounded-xl border-2 transition-all hover:scale-105 ${
                                        form.color_code?.toLowerCase() === item.hex.toLowerCase()
                                            ? "border-gray-900 ring-2 ring-gray-200"
                                            : "border-transparent"
                                    }`}
                                    style={{
                                        backgroundColor: item.hex
                                    }}
                                />

                            ))}

                        </div>

                        {/* CUSTOM COLOR */}
                        <div className="space-y-2">

                            <label className="text-sm text-gray-600">
                                Custom Color / HEX Code
                            </label>

                            <div className="flex gap-3">

                                <input
                                    type="color"
                                    value={validHex ? form.color_code : "#3B82F6"}
                                    onChange={(e) => {
                                        const hex = e.target.value;

                                        const matched = colorPalette.find(
                                            item => item.hex.toLowerCase() === hex.toLowerCase()
                                        );

                                        updateField(
                                            "color",
                                            matched?.name || "Custom"
                                        );

                                        updateField("color_code", hex);
                                    }}
                                    className="h-11 w-14 cursor-pointer rounded border border-gray-300 p-1"
                                />

                                <input
                                    type="text"
                                    value={form.color_code}
                                    onChange={(e) => handleHexChange(e.target.value)}
                                    placeholder="#3B82F6"
                                    maxLength={7}
                                    className={`flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${
                                        validHex
                                            ? "border-gray-300 focus:ring-blue-500"
                                            : "border-red-400 focus:ring-red-300"
                                    }`}
                                />

                            </div>

                            {!validHex && (
                                <p className="text-xs text-red-500">
                                    Please enter a valid HEX color (e.g. #3B82F6).
                                </p>
                            )}

                        </div>

                        {/* COLOR PREVIEW */}
                        {/*<div className="rounded-xl border border-gray-200 p-4">*/}

                        {/*    <p className="mb-3 text-xs text-gray-500">*/}
                        {/*        Color Preview*/}
                        {/*    </p>*/}

                        {/*    <div className="flex items-center gap-3">*/}

                        {/*        <div*/}
                        {/*            className="h-14 w-14 rounded-xl shadow-sm"*/}
                        {/*            style={{*/}
                        {/*                backgroundColor: validHex*/}
                        {/*                    ? form.color_code*/}
                        {/*                    : "#3B82F6"*/}
                        {/*            }}*/}
                        {/*        />*/}

                        {/*        <div>*/}
                        {/*            <p className="font-semibold text-gray-800">*/}
                        {/*                {form.procedure_name || "Treatment"}*/}
                        {/*            </p>*/}

                        {/*            <p className="text-xs text-gray-500">*/}
                        {/*                {validHex*/}
                        {/*                    ? form.color_code*/}
                        {/*                    : "Invalid HEX"}*/}
                        {/*            </p>*/}

                        {/*            <p className="text-xs text-gray-500">*/}
                        {/*                {form.color || "Blue"}*/}
                        {/*            </p>*/}
                        {/*        </div>*/}

                        {/*    </div>*/}

                        {/*</div>*/}

                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-end gap-3 border-t pt-4">

                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={isSaving}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSaving || !validHex}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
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
