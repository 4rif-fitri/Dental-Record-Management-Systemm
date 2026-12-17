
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

            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-black bg-white shadow-[4px_4px_0px_#000]">

                {/* HEADER */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black bg-white px-6 py-4">

                    <h2 className="text-2xl font-black text-black">
                        {selectedProcedure
                            ? "Update Treatment"
                            : "Add Treatment"}
                    </h2>

                    <button
                        type="button"
                        onClick={closeModal}
                        disabled={isSaving}
                        className="text-2xl font-bold text-black transition hover:text-red-600 disabled:opacity-50"
                    >
                        &times;
                    </button>

                </div>

                {/* FORM */}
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
                            className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black outline-none focus:bg-[#f1f0f5]"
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
                            className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black outline-none focus:bg-[#f1f0f5]"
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
                            className="w-full resize-none border border-black bg-white px-3 py-2.5 text-sm text-black outline-none focus:bg-[#f1f0f5]"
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
                            className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black outline-none focus:bg-[#f1f0f5]"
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
                                className="w-full border border-black bg-white py-2.5 pl-12 pr-3 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                            />

                        </div>
                    </div>

                    {/* COLOR SELECTION */}
                    <div className="space-y-3">

                        <label className="block text-sm font-bold text-black">
                            Select Color
                        </label>

                        <div className="grid grid-cols-6 gap-3">

                            {colorPalette.map(item => (

                                <button
                                    key={item.hex}
                                    type="button"
                                    title={item.name}
                                    onClick={() => handlePaletteSelect(item)}
                                    className={`h-14 w-full border-2 transition-all hover:scale-105 ${
                                        form.color_code?.toLowerCase() === item.hex.toLowerCase()
                                            ? "border-black ring-2 ring-black ring-offset-2"
                                            : "border-gray-300"
                                    }`}
                                    style={{
                                        backgroundColor: item.hex
                                    }}
                                />

                            ))}

                        </div>

                        {/* CUSTOM COLOR */}
                        <div className="space-y-2">

                            <label className="block text-sm font-bold text-black">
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
                                    className="h-11 w-14 cursor-pointer border border-black bg-white p-1"
                                />

                                <input
                                    type="text"
                                    value={form.color_code}
                                    onChange={(e) => handleHexChange(e.target.value)}
                                    placeholder="#3B82F6"
                                    maxLength={7}
                                    className={`min-w-0 flex-1 border bg-white px-3 py-2 text-sm text-black outline-none ${
                                        validHex
                                            ? "border-black focus:bg-[#f1f0f5]"
                                            : "border-red-600 focus:bg-red-50"
                                    }`}
                                />

                            </div>

                            {!validHex && (
                                <p className="text-xs font-semibold text-red-600">
                                    Please enter a valid HEX color (e.g. #3B82F6).
                                </p>
                            )}

                        </div>

                    </div>

                    {/* FOOTER */}
                    <div className="flex justify-end gap-3 border-t border-black pt-4">

                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={isSaving}
                            className="border border-black bg-[#f1f0f5] px-5 py-2.5 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSaving || !validHex}
                            className="border border-black bg-[#c5f36a] px-5 py-2.5 text-sm font-black text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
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
