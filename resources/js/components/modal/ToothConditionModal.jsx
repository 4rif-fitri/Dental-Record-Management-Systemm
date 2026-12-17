
import React from "react";
import PageTitle from "@/components/atom/PageTitle.jsx";

const ToothConditionModal = ({
                                 selectedCondition,
                                 colorPresets,
                                 handleCustomColor,
                                 setForm,
                                 handleSelectColor,
                                 closeModal,
                                 handleSubmit,
                                 form,
                                 handleChange,
                                 isSaving
                             }) => {

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">

            <div className="w-full max-w-lg overflow-hidden border border-black bg-white shadow-[4px_4px_0px_#000]">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-black px-6 py-4">

                    <PageTitle
                        title={selectedCondition ? "Update Condition" : "Create Condition"}
                    />

                    <button
                        type="button"
                        onClick={closeModal}
                        className="text-2xl font-bold text-black transition hover:text-red-600"
                    >
                        &times;
                    </button>

                </div>

                <form onSubmit={handleSubmit}>

                    <div className="space-y-4 p-6">

                        {/* Condition Name */}
                        <div>

                            <label className="mb-1.5 block text-sm font-bold text-black">
                                Condition Name
                            </label>

                            <input
                                type="text"
                                name="condition_name"
                                value={form.condition_name}
                                onChange={handleChange}
                                placeholder="e.g. Dental Caries"
                                maxLength={100}
                                required
                                className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                            />

                        </div>

                        {/* Condition Code */}
                        <div>

                            <label className="mb-1.5 block text-sm font-bold text-black">
                                Condition Code
                            </label>

                            <input
                                type="text"
                                name="condition_code"
                                value={form.condition_code}
                                onChange={handleChange}
                                placeholder="e.g. CAR"
                                maxLength={100}
                                required
                                className="w-full border border-black bg-white px-3 py-2.5 text-sm text-black outline-none focus:bg-[#f1f0f5]"
                            />

                        </div>

                        {/* Select Color */}
                        <div>

                            <label className="mb-3 block text-sm font-bold text-black">
                                Select Color
                            </label>

                            <div className="grid grid-cols-6 gap-3">

                                {colorPresets.map((preset) => (

                                    <button
                                        key={preset.color}
                                        type="button"
                                        title={`${preset.name} - ${preset.hex}`}
                                        onClick={() => handleSelectColor(preset)}
                                        className={`aspect-square w-full border-2 transition hover:scale-105 ${preset.color} ${
                                            form.color === preset.color
                                                ? "border-black ring-2 ring-black ring-offset-2"
                                                : "border-gray-300"
                                        }`}
                                    />

                                ))}

                            </div>

                        </div>

                        {/* Custom Color / HEX Code */}
                        <div>

                            <label className="mb-2 block text-sm font-bold text-black">
                                Custom Color / HEX Code
                            </label>

                            <div className="flex gap-3">

                                <input
                                    type="color"
                                    value={form.color_code}
                                    onChange={handleCustomColor}
                                    className="h-11 w-14 cursor-pointer border border-black bg-white p-1"
                                />

                                <input
                                    type="text"
                                    value={form.color_code}
                                    onChange={(e) => {
                                        setForm(prev => ({
                                            ...prev,
                                            color: "custom",
                                            color_code: e.target.value
                                        }));
                                    }}
                                    placeholder="#EF4444"
                                    maxLength={7}
                                    className="min-w-0 flex-1 border border-black bg-white px-3 py-2 font-mono text-sm uppercase text-black outline-none focus:bg-[#f1f0f5]"
                                />

                            </div>

                        </div>

                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-black px-6 py-4">

                        <button
                            type="submit"
                            disabled={isSaving}
                            className="border border-black bg-[#c5f36a] px-5 py-2 text-sm font-bold text-black shadow-[2px_2px_0px_#000] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSaving
                                ? "Saving..."
                                : selectedCondition
                                    ? "Update Condition"
                                    : "Create Condition"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default ToothConditionModal;
