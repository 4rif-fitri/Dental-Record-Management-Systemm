
import React from "react";
import PageTitle from "@/components/atom/PageTitle.jsx";

const ToothConditionModal = ({
                                 selectedCondition,
                                 handleCustomColor,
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

                        {/* Custom Color */}
                        <div>
                            <label className="mb-2 block text-sm font-bold text-black">
                                Custom Color
                            </label>

                            <div className="flex items-center gap-3">

                                <input
                                    type="color"
                                    value={form.color_code || "#EF4444"}
                                    onChange={handleCustomColor}
                                    className="h-10 w-full cursor-pointer border border-black bg-white p-1"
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
