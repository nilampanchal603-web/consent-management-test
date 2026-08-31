import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { signup, updateProfile, updateMarketingPreferences } from "../lib/api";
import { requestConsent } from "../consent-sdk/consentSDK";
import { useAuth } from "../context/AuthContext";

const STEPS = ["Account", "Profile", "Marketing Preferences", "Review"];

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

const StepDots = ({ step }) => (
    <div className="mb-6 flex items-center justify-center gap-2">
        {STEPS.map((label, idx) => (
            <div key={label} className="flex items-center gap-2">
                <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                        idx < step
                            ? "bg-emerald-600 text-white"
                            : idx === step
                            ? "border-2 border-emerald-600 text-emerald-700"
                            : "border border-slate-300 text-slate-400"
                    }`}
                >
                    {idx + 1}
                </div>
                {idx < STEPS.length - 1 && <div className="h-px w-6 bg-slate-300" />}
            </div>
        ))}
    </div>
);

// ---- Step 1: Account -------------------------------------------------

const AccountStep = ({ onNext }) => {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ mode: "all" });
    const { login } = useAuth();
    const [serverError, setServerError] = useState("");

    const onSubmit = async (data) => {
        setServerError("");
        try {
            const res = await signup({
                fullName: data.fullName,
                email: data.email,
                phone: data.phone,
                password: data.password,
                country: data.country,
                consent: true,
            });

            const sessionUser = {
                id: res.data.id,
                fullName: res.data.fullName,
                email: res.data.email,
            };
            login(sessionUser);

            // The signup route's explicit `consent: true` flag satisfies
            // requireConsent without writing a ConsentRecord, so log one via
            // the SDK now that we have a userId, for Consent Settings.
            try {
                await requestConsent({
                    purpose: "account_creation",
                    dataCategory: ["Identity Data", "Contact Data"],
                    source: "Register Wizard — Step 1",
                });
            } catch {
                // Non-fatal: the account was still created successfully.
            }

            onNext(sessionUser);
        } catch (error) {
            setServerError(error.message || "Signup failed");
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
            data-consent-form="true"
            data-consent-purpose="account_creation"
            data-consent-app-id="consent-test-app"
            data-personal-data="fullName,email,phone,password,country"
            data-data-category="Identity Data,Contact Data"
        >
            <div>
                <label htmlFor="fullName" className={labelClass}>Full name</label>
                <input id="fullName" placeholder="Enter your full name" className={fieldClass(errors.fullName)}
                    {...register("fullName", { required: "Full name is required", minLength: { value: 3, message: "Full name must be at least 3 characters" } })} />
                <p className={errorClass}>{errors.fullName?.message}</p>
            </div>

            <div>
                <label htmlFor="email" className={labelClass}>Email</label>
                <input id="email" type="email" placeholder="you@example.com" className={fieldClass(errors.email)}
                    {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" } })} />
                <p className={errorClass}>{errors.email?.message}</p>
            </div>

            <div>
                <label htmlFor="phone" className={labelClass}>Phone</label>
                <input id="phone" type="tel" maxLength={10} placeholder="Enter your phone number" className={fieldClass(errors.phone)}
                    {...register("phone", { required: "Phone number is required", pattern: { value: /^[6-9][0-9]{9}$/, message: "Phone number must be 10 digits" } })} />
                <p className={errorClass}>{errors.phone?.message}</p>
            </div>

            <div>
                <label htmlFor="password" className={labelClass}>Password</label>
                <input id="password" type="password" placeholder="Create a strong password" className={fieldClass(errors.password)}
                    {...register("password", { required: "Password is required", pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&]).{8,}$/, message: "8+ chars, upper, lower, number and special character" } })} />
                <p className={errorClass}>{errors.password?.message}</p>
            </div>

            <div>
                <label htmlFor="country" className={labelClass}>Country</label>
                <input id="country" placeholder="Enter your country" className={fieldClass(errors.country)}
                    {...register("country", { required: "Country is required" })} />
                <p className={errorClass}>{errors.country?.message}</p>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <label className="flex items-start gap-2 text-xs leading-5 text-slate-600">
                    <input type="checkbox" required defaultChecked className="mt-0.5 h-4 w-4 accent-emerald-600" />
                    I consent to the processing of the above details for the purpose of
                    <span className="font-medium text-slate-800">&nbsp;account_creation</span>.
                </label>
            </div>

            {serverError && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{serverError}</p>
            )}

            <button type="submit" disabled={isSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">
                {isSubmitting ? "Creating account…" : "Continue"}
            </button>
        </form>
    );
};

// ---- Step 2: Profile ---------------------------------------------------

const ProfileStep = ({ onNext, onBack }) => {
    const { register, handleSubmit, formState: { isSubmitting } } = useForm({ mode: "all" });
    const [serverError, setServerError] = useState("");

    const onSubmit = async (data) => {
        setServerError("");
        try {
            await requestConsent({
                purpose: "profile_management",
                dataCategory: ["Identity Data", "Contact Data"],
                source: "Register Wizard — Step 2",
            });
            await updateProfile(data);
            onNext();
        } catch (error) {
            setServerError(error.message || "Failed to save profile");
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            data-consent-form="true"
            data-consent-purpose="profile_management"
            data-consent-app-id="consent-test-app"
            data-personal-data="dateOfBirth,gender,address,city,state,pincode"
            data-data-category="Identity Data,Contact Data"
        >
            <p className="text-xs text-slate-500">Optional — you can skip and complete this later from your Profile page.</p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="dateOfBirth" className={labelClass}>Date of birth</label>
                    <input id="dateOfBirth" type="date" className={fieldClass(false)} {...register("dateOfBirth")} />
                </div>
                <div>
                    <label htmlFor="gender" className={labelClass}>Gender</label>
                    <select id="gender" className={fieldClass(false)} {...register("gender")}>
                        <option value="">Select</option>
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                        <option value="other">Other</option>
                    </select>
                </div>
            </div>

            <div>
                <label htmlFor="address" className={labelClass}>Address</label>
                <input id="address" placeholder="Street address" className={fieldClass(false)} {...register("address")} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                    <label htmlFor="city" className={labelClass}>City</label>
                    <input id="city" className={fieldClass(false)} {...register("city")} />
                </div>
                <div>
                    <label htmlFor="state" className={labelClass}>State</label>
                    <input id="state" className={fieldClass(false)} {...register("state")} />
                </div>
                <div>
                    <label htmlFor="pincode" className={labelClass}>Pincode</label>
                    <input id="pincode" className={fieldClass(false)} {...register("pincode")} />
                </div>
            </div>

            {serverError && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{serverError}</p>
            )}

            <div className="flex gap-3">
                <button type="button" onClick={onBack} className="w-1/3 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    Back
                </button>
                <button type="button" onClick={() => onNext()} className="w-1/3 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    Skip
                </button>
                <button type="submit" disabled={isSubmitting} className="w-1/3 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                    {isSubmitting ? "Saving…" : "Continue"}
                </button>
            </div>
        </form>
    );
};

// ---- Step 3: Marketing Preferences --------------------------------------

const CHANNELS = [
    { key: "email", purpose: "marketing_email", label: "Email" },
    { key: "sms", purpose: "marketing_sms", label: "SMS" },
    { key: "whatsapp", purpose: "marketing_whatsapp", label: "WhatsApp" },
    { key: "phone", purpose: "marketing_phone", label: "Phone Calls" },
];

const MarketingStep = ({ onNext, onBack }) => {
    const [selected, setSelected] = useState({ email: false, sms: false, whatsapp: false, phone: false });
    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState("");

    const toggle = (key) => setSelected((prev) => ({ ...prev, [key]: !prev[key] }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError("");
        const chosen = CHANNELS.filter((c) => selected[c.key]);
        if (chosen.length === 0) {
            onNext();
            return;
        }
        setSaving(true);
        try {
            for (const channel of chosen) {
                await requestConsent({
                    purpose: channel.purpose,
                    dataCategory: ["Contact Data", "Marketing Data"],
                    source: "Register Wizard — Step 3",
                });
            }
            await updateMarketingPreferences(selected);
            onNext();
        } catch (error) {
            setServerError(error.message || "Failed to save marketing preferences");
        } finally {
            setSaving(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-consent-form="true"
            data-consent-purpose="marketing_email,marketing_sms,marketing_whatsapp,marketing_phone"
            data-consent-app-id="consent-test-app"
            data-personal-data="email,phone"
            data-data-category="Contact Data,Marketing Data"
        >
            <p className="text-xs text-slate-500">Optional — choose how you'd like to hear from us. Each channel is independent.</p>

            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {CHANNELS.map((channel) => (
                    <li key={channel.key} className="flex items-center justify-between gap-4 p-4">
                        <span className="text-sm font-medium text-slate-800">{channel.label}</span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={selected[channel.key]}
                            onClick={() => toggle(channel.key)}
                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${selected[channel.key] ? "bg-emerald-600" : "bg-slate-300"}`}
                        >
                            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${selected[channel.key] ? "translate-x-5" : "translate-x-0.5"}`} />
                        </button>
                    </li>
                ))}
            </ul>

            {serverError && (
                <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{serverError}</p>
            )}

            <div className="flex gap-3">
                <button type="button" onClick={onBack} className="w-1/2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    Back
                </button>
                <button type="submit" disabled={saving} className="w-1/2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                    {saving ? "Saving…" : "Continue"}
                </button>
            </div>
        </form>
    );
};

// ---- Step 4: Review -----------------------------------------------------

const ReviewStep = ({ user }) => {
    const navigate = useNavigate();
    return (
        <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl">✓</div>
            <h2 className="text-lg font-semibold text-slate-900">You're all set{user?.fullName ? `, ${user.fullName}` : ""}!</h2>
            <p className="text-sm text-slate-500">
                Your account has been created and your preferences saved. You can review or change any
                of them later from your Dashboard.
            </p>
            <button
                type="button"
                onClick={() => navigate("/dashboard", { replace: true })}
                className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
                Go to Dashboard
            </button>
        </div>
    );
};

// ---- Wizard shell ---------------------------------------------------------

const RegisterComplete = () => {
    const [step, setStep] = useState(0);
    const [user, setUser] = useState(null);

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto flex w-full max-w-md flex-col">
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Create your account
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Step {step + 1} of {STEPS.length} — {STEPS[step]}
                    </p>
                </div>

                <StepDots step={step} />

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    {step === 0 && (
                        <AccountStep
                            onNext={(sessionUser) => {
                                setUser(sessionUser);
                                setStep(1);
                            }}
                        />
                    )}
                    {step === 1 && <ProfileStep onNext={() => setStep(2)} onBack={() => setStep(0)} />}
                    {step === 2 && <MarketingStep onNext={() => setStep(3)} onBack={() => setStep(1)} />}
                    {step === 3 && <ReviewStep user={user} />}
                </div>

                {step === 0 && (
                    <p className="mt-6 text-center text-sm text-slate-500">
                        Already have an account?{" "}
                        <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline">
                            Log in
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default RegisterComplete;
