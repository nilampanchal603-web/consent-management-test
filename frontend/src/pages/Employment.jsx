import React from "react";
import { useForm } from "react-hook-form";

const Employment = () => {

    const { register, handleSubmit, formState: { errors }, } = useForm();

    const onSubmit = (data) => {
        console.log(data);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-6">

            <div className="w-full max-w-4xl rounded-xl bg-white px-6 py-4 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <div className="mb-4 text-center">
                    <h1 className="text-2xl font-bold text-[#26332C]">
                        Employment
                    </h1>

                    <p className="mt-1 text-sm text-[#68756E]">
                        Enter your employment details.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-2">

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

                        <select
                            id="employmentType"
                            {...register("employmentType", {
                                required: "Employment type is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]">
                            <option value="">Select employment type</option>
                            <option value="full-time">Full-time</option>
                            <option value="part-time">Part-time</option>
                            <option value="contract">Contract</option>
                            <option value="internship">Internship</option>
                            <option value="freelance">Freelance</option>
                        </select>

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

                        <select
                            id="annualIncomeRange"
                            {...register("annualIncomeRange", {
                                required: "Annual income range is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]">
                            <option value="">Select annual income range</option>
                            <option value="below-3-lakhs">Below ₹3 Lakhs</option>
                            <option value="3-5-lakhs">₹3 Lakhs - ₹5 Lakhs</option>
                            <option value="5-10-lakhs">₹5 Lakhs - ₹10 Lakhs</option>
                            <option value="10-20-lakhs">₹10 Lakhs - ₹20 Lakhs</option>
                            <option value="above-20-lakhs">Above ₹20 Lakhs</option>
                        </select>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.annualIncomeRange?.message}
                        </p>
                    </div>

                    {/* Submit */}
                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            className="w-full rounded-md bg-[#3F8F5B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                            Submit
                        </button>
                    </div>

                </form>

            </div>
        </div>
    );
};

export default Employment;