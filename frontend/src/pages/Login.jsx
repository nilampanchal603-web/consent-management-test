import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { login as loginApi } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
    const { register, handleSubmit, formState: { errors, isSubmitting }, } = useForm({mode:"onChange"});
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState("");

    const validations = {
        email: {
            required: {
                value: true,
                message: "Email is required",
            },
        },

        password: {
            required: {
                value: true,
                message: "Password is required"
            },
            pattern: {
                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&]).{8,}$/,
                message: "Password must contain 8 characters, uppercase, lowercase, number and special character",
            },
        },
    };
    const onSubmit = async (data) => {
        setServerError("");
        try {
            const res = await loginApi({ email: data.email, password: data.password });
            login({ id: res.user.id, fullName: res.user.fullName, email: res.user.email });
            navigate("/dashboard", { replace: true });
        } catch (error) {
            setServerError(error.message || "Login failed");
        }
    };

    // Already logged in? Skip the login screen.
    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const fieldClass = (hasError) =>
        [
            "w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400",
            "shadow-sm outline-none transition focus:ring-2",
            hasError
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100",
        ].join(" ");

    const labelClass = "mb-1 block text-sm font-medium text-slate-700";
    const errorClass = "mt-1 min-h-[16px] text-xs font-medium text-red-600";

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-6">

            <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-sm border border-slate-200">

                {/* Heading */}
                <h1 className="mb-1 text-center text-2xl font-semibold tracking-tight text-slate-900">
                    Login
                </h1>

                <p className="mb-5 text-center text-xs text-slate-500">
                    Welcome back! Please login to your account
                </p>

                <form
                    onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3"                >

                    {/* Email */}
                    <div>
                        <label htmlFor="email" className={labelClass}>Email</label>

                        <input
                            type="email"
                            id="email"
                            autoComplete="off"
                            placeholder="Enter your email"
                            aria-invalid={errors.email ? "true" : "false"}
                            {...register("email", validations.email)}
                            className={fieldClass(errors.email)}/>

                        <p className={errorClass}>
                            {errors.email?.message}
                        </p>
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="password" className={labelClass}>Password</label>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                autoComplete="new-password"
                                placeholder="Enter your password"
                                aria-invalid={errors.password ? "true" : "false"}
                                {...register("password", validations.password)}
                                className={`${fieldClass(errors.password)} pr-16`}/>
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-slate-500 hover:text-slate-700"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>

                        <p className={errorClass}>
                            {errors.password?.message}
                        </p>
                    </div>

                    {/* Forgot Password */}
                    <div className="flex justify-end">
                        <a
                            href="/forgot-password"
                            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline">
                            Forgot Password?
                        </a>
                    </div>

                    {/* Server error */}
                    {serverError && (
                        <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                            {serverError}
                        </p>
                    )}

                    {/* Login Button */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-2 w-full rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
                        {isSubmitting ? "Logging in…" : "Login"}
                    </button>

                    {/* Signup Link */}
                    <p className="pt-2 text-center text-sm text-slate-500">
                        Don't have an account?{" "}
                        <Link
                            to="/register/complete"
                            className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline">
                            Sign Up
                        </Link>
                    </p>

                </form>
            </div>
        </div>
    );
};

export default Login;
