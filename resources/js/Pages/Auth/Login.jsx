
import React, { useState } from "react";
import AuthLayout from "../../layout/AuthLayout";
import { route } from "ziggy-js";
import { useForm } from "@inertiajs/react";

import {
    Mail,
    Lock,
    Eye,
    EyeOff,
} from "lucide-react";

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
    } = useForm({
        username: "",
        password: "",
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route("userLogin"));
    };

    return (
        <AuthLayout>
            <div>

                <div className="bg-white border-black flex flex-col justify-center pt-13">

                    <div className="mb-6">
                            <h2 className="text-2xl font-extrabold text-black tracking-tight">
                                Sign in
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Welcome back. Enter your details to continue.
                            </p>
                        </div>

                    <form onSubmit={handleSubmit} className="space-y-4 h-80">
                                <div>
                                    <label
                                        htmlFor="username"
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
                                            type="text"
                                            id="username"
                                            name="username"
                                            autoComplete="username"
                                            value={data.username}
                                            onChange={(e) =>
                                                setData("username", e.target.value)
                                            }
                                            placeholder="you@company.com"
                                            className="w-full h-[38px] pl-10 pr-3 border border-black bg-white text-sm outline-none focus:ring-1 focus:ring-black"
                                        />
                                    </div>

                                    {errors.username && (
                                        <p className="text-xs text-red-600 mt-1">
                                            {errors.username}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label
                                            htmlFor="password"
                                            className="text-sm font-medium text-black"
                                        >
                                            Password
                                        </label>

                                        <a
                                            href={route("password.forgot.page")}
                                            className="text-xs text-black underline underline-offset-2"
                                        >
                                            Forgot password?
                                        </a>
                                    </div>

                                    <div className="relative">
                                        <Lock
                                            size={15}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                                        />

                                        <input
                                            type={showPassword ? "text" : "password"}
                                            id="password"
                                            name="password"
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(e) =>
                                                setData("password", e.target.value)
                                            }
                                            placeholder="••••••••"
                                            className="w-full h-[38px] pl-10 pr-12 border border-black bg-white text-sm outline-none focus:ring-1 focus:ring-black"
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full border border-black flex items-center justify-center hover:bg-gray-100"
                                        >
                                            {showPassword ? (
                                                <EyeOff size={15} />
                                            ) : (
                                                <Eye size={15} />
                                            )}
                                        </button>
                                    </div>

                                    {errors.password && (
                                        <p className="text-xs text-red-600 mt-1">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <button type="submit" disabled={processing}
                                    className="w-full h-[45px] bg-[#c5f36a] border border-black text-black text-sm font-semibold hover:bg-[#b3e653] transition disabled:opacity-60">
                                    {processing ? "Signing in..." : "Sign in"}
                                </button>

                        </form>

                </div>

            </div>
        </AuthLayout>
    );
};

export default Login;
