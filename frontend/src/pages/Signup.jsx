import { useState } from "react";
import { useForm } from "react-hook-form";

const Signup = () => {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "all" });

    const [showPassword, setShowPassword] = useState(false);

    const validations = {
        fullName: {
            required: {
                value: true,
                message: "Full name is required"
            },
            minLength: {
                value: 3,
                message: "Full name must be at least 3 characters",
            },
        },
        email: {
            required: {
                value: true,
                message: "Email is required"
            },
            pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
            },
        },
        phone: {
            required: {
                value: true,
                message: "Phone number is required"
            },
            pattern: {
                value: /^[6-9][0-9]{9}$/,
                message: "Phone number must be 10 digits",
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
        country: {
            required: {
                value: true,
                message: "Country is required"
            },
        },
    };

    const onSubmit = (data) => {
        console.log(data);

        // Backend API (not wired yet):
        // POST /api/auth/signup
    };

    const fieldClass = (hasError) =>
        [
            "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400",
            "shadow-sm outline-none transition focus:ring-2",
            hasError
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100",
        ].join(" ");

    const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";
    const errorClass = "mt-1 min-h-[18px] text-xs font-medium text-red-600";

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto flex w-full max-w-md flex-col">

                {/* Header */}
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Create your account
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Sign up to get started — it only takes a minute.
                    </p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">

                        {/* Full Name */}
                        <div>
                            <label htmlFor="fullName" className={labelClass}>Full name</label>
                            <input
                                type="text"
                                id="fullName"
                                autoComplete="name"
                                placeholder="Enter your full name"
                                aria-invalid={errors.fullName ? "true" : "false"}
                                {...register("fullName", validations.fullName)}
                                className={fieldClass(errors.fullName)}
                            />
                            <p className={errorClass}>{errors.fullName?.message}</p>
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className={labelClass}>Email</label>
                            <input
                                type="email"
                                id="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                aria-invalid={errors.email ? "true" : "false"}
                                {...register("email", validations.email)}
                                className={fieldClass(errors.email)}
                            />
                            <p className={errorClass}>{errors.email?.message}</p>
                        </div>

                        {/* Phone */}
                        <div>
                            <label htmlFor="phone" className={labelClass}>Phone</label>
                            <input
                                type="tel"
                                id="phone"
                                inputMode="numeric"
                                autoComplete="tel"
                                maxLength={10}
                                placeholder="Enter your phone number"
                                aria-invalid={errors.phone ? "true" : "false"}
                                {...register("phone", validations.phone)}
                                className={fieldClass(errors.phone)}
                            />
                            <p className={errorClass}>{errors.phone?.message}</p>
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className={labelClass}>Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    autoComplete="new-password"
                                    placeholder="Create a strong password"
                                    aria-invalid={errors.password ? "true" : "false"}
                                    {...register("password", validations.password)}
                                    className={`${fieldClass(errors.password)} pr-16`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-slate-500 hover:text-slate-700"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                            <p className={errorClass}>{errors.password?.message}</p>
                        </div>

                        {/* Country */}
                        <div>
                            <label htmlFor="country" className={labelClass}>Country</label>
                            <input
                                type="text"
                                id="country"
                                autoComplete="country-name"
                                placeholder="Enter your country"
                                aria-invalid={errors.country ? "true" : "false"}
                                {...register("country", validations.country)}
                                className={fieldClass(errors.country)}
                            />
                            <p className={errorClass}>{errors.country?.message}</p>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? "Creating account…" : "Create account"}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <a href="/login" className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline">
                        Log in
                    </a>
                </p>
            </div>
        </div>
    );
};

export default Signup;
