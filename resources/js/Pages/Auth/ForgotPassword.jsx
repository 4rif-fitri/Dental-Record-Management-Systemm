
import React, { useState } from "react";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import AuthLayout from "@/layout/AuthLayout.jsx";
import api from "@/lib/axios.js";

import { Mail, ArrowLeft } from "lucide-react";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            await api.post("/api/auth/forgot-password", {
                email,
            });

            router.visit(route("password.verify.page"), {
                data: { email },
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to send PIN. Please try again."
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
                        Forgot password?
                    </h1>

                    <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                        Enter your registered email address.
                        We will send you a 6-digit PIN.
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

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-black mb-1.5"
                        >
                            Email address
                        </label>

                        <div className="relative">
                            <Mail
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                            />

                            <input
                                type="email"
                                id="email"
                                name="email"
                                autoComplete="email"
                                placeholder="you@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full h-[42px] pl-10 pr-3 border border-black bg-white text-sm text-black placeholder:text-gray-400 outline-none focus:ring-1 focus:ring-black"
                            />
                        </div>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-[45px] bg-[#c5f36a] border border-black text-black text-sm font-semibold hover:bg-[#b3e653] transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading ? "Sending PIN..." : "Send PIN"}
                    </button>

                </form>

                {/* Back to Login */}
                <div className="border-t border-black mt-5 pt-4">
                    <a
                        href={route("login")}
                        className="flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-black transition"
                    >
                        <ArrowLeft size={15} />
                        Back to Login
                    </a>
                </div>

            </div>
        </AuthLayout>
    );
};

export default ForgotPassword;
