
import React, { useEffect, useRef } from "react";
import { usePage } from "@inertiajs/react";

const PatientDetails = ({ patientDetails, isSigned }) => {
    const { auth } = usePage().props;

    const canvasRef = useRef(null);

    const consentAlreadySigned =
        isSigned ?? Boolean(patientDetails?.consent_sign_url);

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        const rect = canvas.getBoundingClientRect();
        const ratio = window.devicePixelRatio || 1;

        canvas.width = rect.width * ratio;
        canvas.height = rect.height * ratio;

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#000000";

        const signature = patientDetails?.consent_sign_url;

        if (signature) {
            const img = new Image();

            img.onload = () => {
                ctx.clearRect(0, 0, rect.width, rect.height);
                ctx.drawImage(
                    img,
                    0,
                    0,
                    rect.width,
                    rect.height
                );
            };

            img.onerror = () => {
                console.error("Unable to load patient signature");
            };

            img.src = signature;
        } else {
            ctx.clearRect(0, 0, rect.width, rect.height);
        }
    }, [patientDetails?.consent_sign_url]);

    return (
        <div className="mb-2 flex flex-col flex-wrap gap-2 p-4 text-black">

            <h1 className="text-2xl font-black tracking-tight text-black sm:text-3xl">
                Patient Details
            </h1>

            <div className="overflow-x-auto border border-black bg-white shadow-[2px_2px_0px_#000]">
                <table className="w-full border-collapse text-sm">

                    <tbody>
                    <tr className="border-b border-black">
                        <td className="w-[20%] bg-[#f1f0f5] px-4 py-3 font-semibold">
                            Name
                        </td>
                        <td className="px-4 py-3 font-bold">
                            {patientDetails.name}
                        </td>
                    </tr>

                    <tr className="border-b border-black">
                        <td className="bg-[#f1f0f5] px-4 py-3 font-semibold">
                            Phone Number
                        </td>
                        <td className="px-4 py-3 font-bold">
                            {patientDetails.phone_number}
                        </td>
                    </tr>

                    <tr className="border-b border-black">
                        <td className="bg-[#f1f0f5] px-4 py-3 font-semibold">
                            Email
                        </td>
                        <td className="break-words px-4 py-3 font-bold">
                            {patientDetails.email}
                        </td>
                    </tr>

                    <tr className="border-b border-black">
                        <td className="bg-[#f1f0f5] px-4 py-3 font-semibold">
                            Gender
                        </td>
                        <td className="px-4 py-3 font-bold">
                            {patientDetails.gender}
                        </td>
                    </tr>

                    <tr className="border-b border-black">
                        <td className="bg-[#f1f0f5] px-4 py-3 font-semibold">
                            IC Passport
                        </td>
                        <td className="px-4 py-3 font-bold">
                            {patientDetails.ic_passport}
                        </td>
                    </tr>

                    <tr className="border-b border-black">
                        <td className="bg-[#f1f0f5] px-4 py-3 font-semibold">
                            Student Staff ID
                        </td>
                        <td className="px-4 py-3 font-bold">
                            {patientDetails.student_staff_id}
                        </td>
                    </tr>

                    <tr>
                        <td className="bg-[#f1f0f5] px-4 py-3 align-top font-semibold">
                            <p>Patient Signature</p>

                            {consentAlreadySigned && (
                                <span className="mt-2 inline-block border border-black bg-[#c5f36a] px-3 py-1 text-xs font-bold text-black">
                                        Already Signed
                                    </span>
                            )}
                        </td>

                        <td className="px-4 py-3 font-semibold">
                            <div
                                className={`overflow-hidden border-2 border-dashed ${
                                    consentAlreadySigned
                                        ? "border-green-500"
                                        : "border-black"
                                }`}
                            >
                                <canvas
                                    ref={canvasRef}
                                    className={`h-52 w-full bg-white ${
                                        consentAlreadySigned
                                            ? "cursor-default"
                                            : "cursor-crosshair touch-none"
                                    }`}
                                    style={{ touchAction: "none" }}
                                />
                            </div>
                        </td>
                    </tr>
                    </tbody>

                </table>
            </div>
        </div>
    );
};

export default PatientDetails;
