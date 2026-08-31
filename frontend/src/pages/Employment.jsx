import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { getEmployment, createEmployment, updateEmployment } from "../lib/api";
import { submitWithConsent } from "../consent-sdk/consentSDK";

const PERSONAL_DATA = "companyName,jobTitle,employeeId,workEmail,workPhone,employmentType,annualIncomeRange";
const DATA_CATEGORY = "Employment Data,Professional Data,Financial Profile Data";

const Employment = () => {
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
    const [mode, setMode] = useState("loading"); // loading | add | edit
    const [banner, setBanner] = useState(null); // { type: "success"|"error", text }

    useEffect(() => {
        let active = true;
        getEmployment()
            .then((res) => {
                if (!active) return;
                reset(res.employment);
                setMode("edit");
            })
            .catch((error) => {
                if (!active) return;
                if (error.status === 404) {
                    setMode("add");
                } else {
                    setMode("add");
                    setBanner({ type: "error", text: error.message });
                }
            });
        return () => {
            active = false;
        };
    }, [reset]);

    const onSubmit = async (data) => {
        setBanner(null);
        try {
            await submitWithConsent(
                {
                    purpose: "employment_information",
                    dataCategory: DATA_CATEGORY.split(","),
                    source: "Employment Form",
                },
                async () => {
                    const res =
                        mode === "edit" ? await updateEmployment(data) : await createEmployment(data);
                    reset(res.employment);
                    setMode("edit");
                    setBanner({ type: "success", text: res.message });
                }
            );
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        }
    };

    if (mode === "loading") {
        return <div className="min-h-screen bg-gray-100 flex items-center justify-center text-sm text-slate-500">Loading…</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-6">

            <div className="w-full max-w-4xl rounded-xl bg-white px-6 py-4 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <div className="mb-4 text-center">
                    <h1 className="text-2xl font-bold text-[#26332C]">
                        Employment
                    </h1>

                    <p className="mt-1 text-sm text-[#68756E]">
                        {mode === "edit" ? "View or update your employment details." : "Enter your employment details."}
                    </p>
                </div>

                {banner && (
                    <div
                        className={`mb-4 rounded-md px-3 py-2 text-sm ${
                            banner.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2"
                    data-consent-form="true"
                    data-consent-purpose="employment_information"
                    data-consent-app-id="consent-test-app"
                    data-personal-data={PERSONAL_DATA}
                    data-data-category={DATA_CATEGORY}
                >

                    {/* Company Name */}
                    <div>
                        <label
                            htmlFor="companyName"
                            className="mb-1 block text-sm font-medium text-[#26332C]"                        >
                            Company Name
                        </label>

                        <input
                            type="text"
                            id="companyName"
                            placeholder="Enter company name"
                            {...register("companyName", {
                                required: "Company name is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.companyName?.message}
                        </p>
                    </div>

                    {/* Job Title */}
                    <div>
                        <label
                            htmlFor="jobTitle"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Job Title
                        </label>

                        <input
                            type="text"
                            id="jobTitle"
                            placeholder="Enter job title"
                            {...register("jobTitle", {
                                required: "Job title is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.jobTitle?.message}
                        </p>
                    </div>

                    {/* Employee ID */}
                    <div>
                        <label
                            htmlFor="employeeId"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Employee ID
                        </label>

                        <input
                            type="text"
                            id="employeeId"
                            placeholder="Enter employee ID"
                            {...register("employeeId", {
                                required: "Employee ID is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.employeeId?.message}
                        </p>
                    </div>

                    {/* Work Email */}
                    <div>
                        <label
                            htmlFor="workEmail"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Work Email
                        </label>

                        <input
                            type="email"
                            id="workEmail"
                            placeholder="Enter work email"
                            {...register("workEmail", {
                                required: "Work email is required",
                                pattern: {
                                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                    message: "Enter a valid work email",
                                },
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.workEmail?.message}
                        </p>
                    </div>

                    {/* Work Phone */}
                    <div>
                        <label
                            htmlFor="workPhone"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Work Phone
                        </label>

                        <input
                            type="tel"
                            id="workPhone"
                            placeholder="Enter work phone number"
                            {...register("workPhone", {
                                required: "Work phone is required",
                                pattern: {
                                    value: /^[0-9]{10}$/,
                                    message: "Enter a valid 10-digit phone number",
                                },
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.workPhone?.message}
                        </p>
                    </div>

                    {/* Employment Type */}
                    <div>
                        <label
                            htmlFor="employmentType"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Employment Type
                        </label>

                        <input
                            type="text"
                            id="employmentType"
                            placeholder="e.g. Full Time, Part Time, Contract"
                            {...register("employmentType", {
                                required: "Employment type is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.employmentType?.message}
                        </p>
                    </div>

                    {/* Annual Income Range */}
                    <div className="md:col-span-2">
                        <label
                            htmlFor="annualIncomeRange"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Annual Income Range
                        </label>

                        <input
                            type="text"
                            id="annualIncomeRange"
                            placeholder="e.g. 5-10 LPA"
                            {...register("annualIncomeRange", {
                                required: "Annual income range is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.annualIncomeRange?.message}
                        </p>
                    </div>

                    {/* Submit */}
                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full rounded-md bg-[#3F8F5B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40 disabled:opacity-60">
                            {isSubmitting ? "Saving…" : mode === "edit" ? "Save Changes" : "Submit"}
                        </button>
                    </div>

                </form>

            </div>
        </div>
    );
};

export default Employment;
