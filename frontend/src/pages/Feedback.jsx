import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { submitFeedback, grantConsentByPurpose } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { getPurpose } from "../consent-sdk/purposes";

const FEEDBACK_PURPOSE = "service_feedback";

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

const RATING_LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

const StarRating = ({ value, onChange }) => (
    <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= value;
            return (
                <button
                    key={star}
                    type="button"
                    onClick={() => onChange(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    aria-pressed={active}
                    className="rounded p-0.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                    <svg
                        viewBox="0 0 20 20"
                        className={`h-8 w-8 ${active ? "text-emerald-500" : "text-slate-300"}`}
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.8L10 14.9l-5.2 2.72.99-5.8L1.58 7.62l5.82-.85L10 1.5z" />
                    </svg>
                </button>
            );
        })}
        <span className="ml-2 text-sm text-slate-500">
            {value ? RATING_LABELS[value - 1] : "No rating"}
        </span>
    </div>
);

const Feedback = () => {
    const { user } = useAuth();
    const [successMessage, setSuccessMessage] = useState("");
    const {
        register,
        handleSubmit,
        control,reset,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "all", defaultValues: { rating: 0 } });


    const onSubmit = async (data) => {
        setSuccessMessage("");

        try {
            if (user?.id) {
                // Logged-in: ensure a service_feedback ConsentRecord exists for
                // THIS user before hitting requireConsent("service_feedback").
                // grant is idempotent (200 "already granted" is fine).
                const meta = getPurpose(FEEDBACK_PURPOSE);
                await grantConsentByPurpose(FEEDBACK_PURPOSE, {
                    source: "Feedback Form",
                    dataCategories: meta?.dataCategories || ["Contact Data", "Feedback Data"],
                });
                await submitFeedback(data);
            } else {
                // Public / not logged in: use the explicit consent-flag path the
                // consent middleware supports for public forms.
                await submitFeedback({ ...data, consent: true });
            }

            setSuccessMessage("Feedback submitted successfully!");
            reset()
        } catch (error) {
            console.error("Feedback submission failed:", error);

            alert(error.message || "Failed to submit feedback");
        }
    };


    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto flex w-full max-w-md flex-col">

                {/* Header */}
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Share Your Feedback
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        We'd love to hear about your experience.
                    </p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    {successMessage && (
                        <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                            ✓ {successMessage}
                        </div>
                    )}
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        className="space-y-4"
                        data-consent-form="true"
                        data-consent-purpose="service_feedback"
                        data-consent-app-id="consent-test-app"
                        data-personal-data="name,email,feedback"
                        data-data-category="Contact Data,Feedback Data"
                    >

                        {/* Name */}
                        <div>
                            <label htmlFor="name" className={labelClass}>Name</label>
                            <input
                                type="text"
                                id="name"
                                autoComplete="name"
                                placeholder="Enter your name"
                                aria-invalid={errors.name ? "true" : "false"}
                                {...register("name", {
                                    required: "Name is required",
                                    minLength: { value: 3, message: "Name must be at least 3 characters" },
                                })}
                                className={fieldClass(errors.name)}
                            />
                            <p className={errorClass}>{errors.name?.message}</p>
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
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Enter a valid email address",
                                    },
                                })}
                                className={fieldClass(errors.email)}
                            />
                            <p className={errorClass}>{errors.email?.message}</p>
                        </div>

                        {/* Rating */}
                        <div>
                            <span className={labelClass}>Rating</span>
                            <Controller
                                control={control}
                                name="rating"
                                rules={{ validate: (v) => v >= 1 || "Please select a rating" }}
                                render={({ field }) => (
                                    <StarRating value={field.value} onChange={field.onChange} />
                                )}
                            />
                            <p className={errorClass}>{errors.rating?.message}</p>
                        </div>

                        {/* Feedback */}
                        <div>
                            <label htmlFor="feedback" className={labelClass}>Feedback</label>
                            <textarea
                                id="feedback"
                                rows="4"
                                placeholder="Tell us what you think..."
                                aria-invalid={errors.feedback ? "true" : "false"}
                                {...register("feedback", {
                                    required: "Feedback is required",
                                    minLength: { value: 10, message: "Feedback must be at least 10 characters" },
                                })}
                                className={`${fieldClass(errors.feedback)} resize-none`}
                            />
                            <p className={errorClass}>{errors.feedback?.message}</p>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? "Submitting…" : "Submit Feedback"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Feedback;
