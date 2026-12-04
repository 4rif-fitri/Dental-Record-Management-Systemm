
import React, { useEffect, useRef, useState } from "react";
import { route } from "ziggy-js";
import Swal from "sweetalert2";
import api from "@/lib/axios.js";
import { usePage } from "@inertiajs/react";

const ConsentTab = ({
                        patientDetails,
                        setPatientDetails,
                        isSigned,
                        setShowConsent,
                    }) => {
    const { auth } = usePage().props;
    const currentRole = auth?.user?.role;

    const canvasRef = useRef(null);
    const isDrawingRef = useRef(false);

    const [hasSignature, setHasSignature] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const consentAlreadySigned =
        isSigned ?? Boolean(patientDetails?.consent_sign_url);

    // =========================================
    // INITIALIZE CANVAS
    // =========================================

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        const resizeCanvas = () => {
            const rect = canvas.getBoundingClientRect();
            const ratio = window.devicePixelRatio || 1;

            const previousImage = canvas.toDataURL();

            canvas.width = rect.width * ratio;
            canvas.height = rect.height * ratio;

            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.strokeStyle = "#111827";

            const img = new Image();

            img.onload = () => {
                ctx.clearRect(0, 0, rect.width, rect.height);

                if (hasSignature) {
                    ctx.drawImage(
                        img,
                        0,
                        0,
                        rect.width,
                        rect.height
                    );
                }
            };

            img.src = previousImage;
        };

        resizeCanvas();

        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(canvas);

        return () => {
            resizeObserver.disconnect();
        };
    }, []);

    // =========================================
    // LOAD EXISTING SIGNATURE
    // =========================================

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
        ctx.strokeStyle = "#111827";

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

                setHasSignature(true);
            };

            img.onerror = () => {
                console.error("Unable to load patient signature");
                setHasSignature(false);
            };

            img.src = signature;
        } else {
            ctx.clearRect(0, 0, rect.width, rect.height);
            setHasSignature(false);
        }
    }, [patientDetails?.consent_sign_url]);

    // =========================================
    // GET POINTER POSITION
    // =========================================

    const getPosition = (event) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();

        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };
    };

    // =========================================
    // START DRAWING
    // =========================================

    const startDrawing = (event) => {
        if (consentAlreadySigned || isSaving) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        const position = getPosition(event);

        ctx.beginPath();
        ctx.moveTo(position.x, position.y);

        isDrawingRef.current = true;

        canvas.setPointerCapture?.(event.pointerId);
    };

    // =========================================
    // DRAW SIGNATURE
    // =========================================

    const draw = (event) => {
        if (!isDrawingRef.current || consentAlreadySigned) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        const position = getPosition(event);

        ctx.lineTo(position.x, position.y);
        ctx.stroke();

        setHasSignature(true);
    };

    // =========================================
    // STOP DRAWING
    // =========================================

    const stopDrawing = () => {
        isDrawingRef.current = false;
    };

    // =========================================
    // CLEAR SIGNATURE
    // =========================================

    const clearSignature = () => {
        if (consentAlreadySigned || isSaving) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        const rect = canvas.getBoundingClientRect();

        ctx.clearRect(
            0,
            0,
            rect.width,
            rect.height
        );

        setHasSignature(false);
    };

    // =========================================
    // SAVE SIGNATURE
    // =========================================

    const handleSaveSignature = async () => {
        if (consentAlreadySigned || isSaving) return;

        if (!patientDetails?.id) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Patient not found.",
            });
            return;
        }

        if (!hasSignature) {
            Swal.fire({
                icon: "warning",
                title: "Warning",
                text: "Please provide your signature.",
            });
            return;
        }

        try {
            setIsSaving(true);

            const signature = canvasRef.current.toDataURL("image/png");

            const response = await api.post(
                route("saveSignature", {
                    id: patientDetails.id,
                }),
                { signature }
            );

            console.log("Save signature response:", response.data);

            const responseData =
                response.data?.data ?? response.data;

            setPatientDetails((prev) => ({
                ...prev,
                consent_sign_url:
                    responseData?.consent_sign_url ?? prev?.consent_sign_url,
            }));

            // Close popup immediately after successful API response
            setShowConsent(false);

            // Show success message
            Swal.fire({
                icon: "success",
                title: "Success",
                text: "Patient signature saved successfully.",
                confirmButtonText: "OK",
            });

        } catch (error) {
            console.error(
                "Save signature error:",
                error.response?.data || error
            );

            Swal.fire({
                icon: "error",
                title: "Failed",
                text:
                    error.response?.data?.message ||
                    "Unable to save signature.",
            });
        } finally {
            setIsSaving(false);
        }
    };

    // =========================================
    // UI
    // =========================================

    return (
        <div className="w-full space-y-6">

            {/* HEADER */}

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">
                        Patient Consent Form
                    </h2>

                    <p className="text-sm text-gray-500">
                        Dental examination and treatment consent
                    </p>
                </div>
            </div>

            {/* CONSENT STATEMENT */}

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                <div className="mb-3 flex items-center gap-2">
                    <div className="h-5 w-1 rounded-full bg-blue-600" />

                    <h3 className="font-semibold text-gray-800">
                        Consent Statement
                    </h3>
                </div>

                <p className="text-justify text-sm leading-7 text-gray-600">
                    I hereby give my consent to undergo the dental
                    examination and treatment explained by the dentist.
                    I acknowledge that the procedures, possible risks
                    and benefits have been explained to me.
                </p>
            </div>

            {/* PATIENT SIGNATURE */}

            <div className="space-y-3">

                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-semibold text-gray-800">
                            Patient Signature
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            {consentAlreadySigned
                                ? "Your signature has been recorded."
                                : "Please sign inside the box below."}
                        </p>
                    </div>

                    {consentAlreadySigned && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                            >
                                <path d="m5 12 4 4L19 6" />
                            </svg>

                            Already Signed
                        </span>
                    )}
                </div>

                {/* SIGNATURE CANVAS */}

                <div
                    className={`
                        relative overflow-hidden rounded-xl
                        border-2 border-dashed bg-white
                        transition-colors
                        ${
                        consentAlreadySigned
                            ? "border-green-300"
                            : "border-gray-300 hover:border-blue-400"
                    }
                    `}
                >
                    <canvas
                        ref={canvasRef}
                        className={`
                            block h-[160px] w-full bg-white
                            ${
                            consentAlreadySigned
                                ? "cursor-default"
                                : "cursor-crosshair"
                        }
                        `}
                        style={{
                            touchAction: "none",
                        }}
                        onPointerDown={
                            consentAlreadySigned
                                ? undefined
                                : startDrawing
                        }
                        onPointerMove={
                            consentAlreadySigned
                                ? undefined
                                : draw
                        }
                        onPointerUp={stopDrawing}
                        onPointerLeave={stopDrawing}
                        onPointerCancel={stopDrawing}
                    />

                    {!hasSignature && !consentAlreadySigned && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <span className="select-none text-sm text-gray-300">
                                Sign here
                            </span>
                        </div>
                    )}
                </div>

                {/* ACTION BUTTONS */}

                {!consentAlreadySigned && currentRole !== "dentist" && (
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">

                        <button
                            type="button"
                            onClick={clearSignature}
                            disabled={!hasSignature || isSaving}
                            className="
                                rounded-lg border border-gray-300
                                bg-white px-4 py-2.5
                                text-sm font-medium text-gray-700
                                transition hover:bg-gray-50
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            Clear
                        </button>

                        <button
                            type="button"
                            onClick={handleSaveSignature}
                            disabled={isSaving || !hasSignature}
                            className="
                                flex items-center justify-center gap-2
                                rounded-lg bg-blue-600 px-5 py-2.5
                                text-sm font-semibold text-white
                                transition hover:bg-blue-700
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            {isSaving ? (
                                <>
                                    <svg
                                        className="h-4 w-4 animate-spin"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />

                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z"
                                        />
                                    </svg>

                                    Saving...
                                </>
                            ) : (
                                <>
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
                                        <path d="M17 21v-8H7v8" />
                                        <path d="M7 3v5h8" />
                                    </svg>

                                    Save Signature
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConsentTab;
