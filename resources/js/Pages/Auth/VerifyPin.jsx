
import React, { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import { route } from "ziggy-js";
import AuthLayout from "@/layout/AuthLayout.jsx";
import api from "@/lib/axios.js";

const VerifyPin = () => {
    const { email } = usePage().props;

    const [pin, setPin] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            await api.post("/api/auth/verify-pin", {
                email,
                pin,
            });

            router.visit(route("password.new.page"), {
                data: {
                    email,
                    pin,
                },
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Invalid PIN. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="w-full">

                {/* Heading */}
                <div className="mb-6">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
                        Verify your PIN
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Enter the 6-digit PIN sent to:
                    </p>

                    <p className="text-sm font-semibold text-black mt-1 break-all">
                        {email}
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="border border-black bg-red-50 px-3 py-2.5 mb-4">
                        <p className="text-sm text-red-600">
                            {error}
                        </p>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* PIN */}
                    <div>
                        <label
                            htmlFor="pin"
                            className="block text-sm font-medium text-black mb-1.5"
                        >
                            Verification PIN
                        </label>

                        <input
                            type="text"
                            id="pin"
                            name="pin"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            required
                            placeholder="000000"
                            value={pin}
                            onChange={(e) =>
                                setPin(
                                    e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 6)
                                )
                            }
                            className="w-full h-[48px] border border-black bg-white px-3 text-center text-xl font-bold tracking-[0.5em] text-black placeholder:text-gray-300 outline-none focus:ring-1 focus:ring-black"
                        />
                    </div>

                    {/* Verify Button */}
                    <button
                        type="submit"
                        disabled={loading || pin.length !== 6}
                        className="w-full h-[45px] bg-[#c5f36a] border border-black text-black text-sm font-semibold hover:bg-[#b3e653] transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading ? "Verifying..." : "Verify PIN"}
                    </button>

                </form>

                {/* Back */}
                <div className="border-t border-black mt-5 pt-4">
                    <a
                        href={route("password.forgot.page")}
                        className="flex items-center justify-center text-sm text-gray-600 hover:text-black transition"
                    >
                        Back
                    </a>
                </div>

            </div>
        </AuthLayout>
    );
};

export default VerifyPin;
