import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext";
import { createSupportTicket, grantConsentByPurpose } from "../lib/api";
import { getPurpose } from "../consent-sdk/purposes";

const SUPPORT_PURPOSE = "customer_support";

const ACCEPTED_EXT = [".pdf", ".jpg", ".jpeg", ".png"];
const MAX_SIZE_MB = 5;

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

const SupportTicket = () => {
        const { user } = useAuth();
    const {
        register,
        handleSubmit,reset,
        formState: { errors, isSubmitting },
    } = useForm({ mode: "all" });

    const validations = {
        name: {
            required: { value: true, message: "Name is required" },
            minLength: { value: 3, message: "Name must be at least 3 characters" },
        },
        email: {
            required: { value: true, message: "Email is required" },
            pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address",
            },
        },
        phone: {
            required: { value: true, message: "Phone number is required" },
            pattern: {
                value: /^[6-9][0-9]{9}$/,
                message: "Phone number must be 10 digits",
            },
        },
        subject: {
            required: { value: true, message: "Subject is required" },
            minLength: { value: 5, message: "Subject must be at least 5 characters" },
        },
        description: {
            required: { value: true, message: "Description is required" },
            minLength: { value: 20, message: "Description must be at least 20 characters" },
        },
        attachment: {
            required: { value: true, message: "An attachment is required" },
            validate: {
                type: (files) => {
                    const file = files?.[0];
                    if (!file) return "An attachment is required";
                    const name = file.name.toLowerCase();
                    return (
                        ACCEPTED_EXT.some((ext) => name.endsWith(ext)) ||
                        "Only PDF, JPG, and PNG files are allowed"
                    );
                },
                size: (files) => {
                    const file = files?.[0];
                    if (!file) return true;
                    return (
                        file.size <= MAX_SIZE_MB * 1024 * 1024 ||
                        `File must be ${MAX_SIZE_MB} MB or smaller`
                    );
                },
            },
        },
        consent: {
            required: { value: true, message: "You must provide consent to submit a ticket" },
        },
    };

   const onSubmit = async (data) => {
    try {
        if (!user?.id) {
            alert("User ID not found. Please login again.");
            return;
        }

        // 1. Ensure the customer_support ConsentRecord exists for THIS user
        //    before hitting the requireConsent("customer_support")-gated route.
        //    grant is idempotent — a 200 "already granted" is fine.
        const meta = getPurpose(SUPPORT_PURPOSE);
        await grantConsentByPurpose(SUPPORT_PURPOSE, {
            source: "Support Ticket Form",
            dataCategories: meta?.dataCategories || ["Identity Data", "Contact Data"],
        });

        // 2. Submit the ticket. apiFetch attaches the same x-user-id
        //    (getSession().id) that was just used to grant consent.
        await createSupportTicket({
            name: data.name,
            email: data.email,
            phone: data.phone,
            subject: data.subject,
            description: data.description,
            attachment: data.attachment?.[0]?.name || null,
        });

        alert("Support ticket created successfully!");
        reset();
    } catch (error) {
        console.error("Support Ticket Error:", error);
        alert(error.message || "Something went wrong while creating the ticket");
    }
};

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-6 sm:px-6 sm:py-8">
            <div className="mx-auto flex w-full max-w-4xl flex-col">

                {/* Header */}
                <div className="mb-4 text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Submit a Support Ticket
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Tell us what went wrong and our team will get back to you.
                    </p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2"
                        data-consent-form="true"
                        data-consent-purpose="customer_support"
                        data-consent-app-id="consent-test-app"
                        data-personal-data="name,email,phone,subject,description,attachment"
                        data-data-category="Identity Data,Contact Data"
                    >

                        {/* Name */}
                        <div>
                            <label htmlFor="name" className={labelClass}>
                                Name
                            </label>
                            <input
                                type="text"
                                id="name"
                                autoComplete="name"
                                placeholder="Enter your name"
                                aria-invalid={errors.name ? "true" : "false"}
                                {...register("name", validations.name)}
                                className={fieldClass(errors.name)}
                            />
                            <p className={errorClass}>{errors.name?.message}</p>
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className={labelClass}>
                                Email
                            </label>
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
                            <label htmlFor="phone" className={labelClass}>
                                Phone
                            </label>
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

                        {/* Subject */}
                        <div>
                            <label htmlFor="subject" className={labelClass}>
                                Subject
                            </label>
                            <input
                                type="text"
                                id="subject"
                                placeholder="Brief summary of your issue"
                                aria-invalid={errors.subject ? "true" : "false"}
                                {...register("subject", validations.subject)}
                                className={fieldClass(errors.subject)}
                            />
                            <p className={errorClass}>{errors.subject?.message}</p>
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className={labelClass}>
                                Description
                            </label>
                            <textarea
                                id="description"
                                rows="3"
                                placeholder="Describe your issue in detail..."
                                aria-invalid={errors.description ? "true" : "false"}
                                {...register("description", validations.description)}
                                className={`${fieldClass(errors.description)} resize-none`}
                            />
                            <p className={errorClass}>
                                {errors.description?.message}
                            </p>
                        </div>

                        {/* Attachment */}
                        <div>
                            <label htmlFor="attachment" className={labelClass}>
                                Attachment
                            </label>
                            <input
                                type="file"
                                id="attachment"
                                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                                aria-invalid={errors.attachment ? "true" : "false"}
                                {...register("attachment", validations.attachment)}
                                className={`${fieldClass(
                                    errors.attachment
                                )} cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100`}
                            />
                            <p className="mt-1 text-xs text-slate-400">
                                PDF, JPG, or PNG · up to {MAX_SIZE_MB} MB
                            </p>
                            <p className={errorClass}>
                                {errors.attachment?.message}
                            </p>
                        </div>

                        {/* Consent */}
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
                            <div className="flex items-start gap-3">
                                <input
                                    type="checkbox"
                                    id="consent"
                                    aria-invalid={errors.consent ? "true" : "false"}
                                    {...register("consent", validations.consent)}
                                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 accent-emerald-600 focus:ring-2 focus:ring-emerald-500"
                                />

                                <label
                                    htmlFor="consent"
                                    className="text-xs leading-5 text-slate-600"
                                >
                                    I consent to the processing of my personal data and
                                    attachment for the purpose{" "}
                                    <span className="font-medium text-slate-800">
                                        customer_support
                                    </span>
                                    , including responding to and resolving my request.
                                </label>
                            </div>

                            <p className="mt-1 min-h-[16px] text-xs font-medium text-red-600">
                                {errors.consent?.message}
                            </p>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-1 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
                        >
                            {isSubmitting ? "Submitting…" : "Submit Ticket"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SupportTicket;
