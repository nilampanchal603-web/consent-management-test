import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

const RequestDemo = () => {
    const { register, handleSubmit, reset, formState: { errors }, } = useForm({ mode: "all" });

    const validations = {
        name: {
            required: {
                value: true,
                message: "Name is required",
            },
            minLength: {
                value: 3,
                message: "Name must be at least 2 characters",
            },
        },

        workEmail: {
            required: {
                value: true,
                message: "Work email is required",
            },
        },

        phone: {
            required: {
                value: true,
                message: "Phone number is required",
            },
            pattern: {
                value: /^[6-9][0-9]{9}$/,
                message: "Enter a valid 10 digit phone number",
            },
        },

        companyName: {
            required: {
                value: true,
                message: "Company name is required",
            },
        },

        jobTitle: {
            required: {
                value: true,
                message: "Job title is required",
            },
        },

        companySize: {
            required: {
                value: true,
                message: "Company size is required",
            },
        },

        message: {
            required: {
                value: true,
                message: "Message is required",
            },
            minLength: {
                value: 10,
                message: "Message must be at least 10 characters",
            },
        },

        consent: {
            required: {
                value: true,
                message: "Consent is required",
            },
        },
    };

    const onSubmit = async (data) => {
        try {
            const response = await axios.post(
                "http://localhost:5000/api/demo-request",
                data
            );

            console.log("Demo Request Response:", response.data);

            alert("Demo request submitted successfully!");
            // Form empty kar do
            reset();
        } catch (error) {
            console.error(
                "Demo Request Error:",
                error.response?.data || error.message
            );

            alert(
                error.response?.data?.message ||
                "Failed to submit demo request"
            );
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-3">

            <div className="w-full max-w-4xl rounded-xl bg-white px-6 py-4 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <h1 className="mb-1 text-center text-2xl font-bold text-[#26332C]">
                    Request a Demo
                </h1>

                <p className="mb-5 text-center text-sm text-[#68756E]">
                    Interested in our product? Request a demo and our team
                    will contact you.
                </p>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-3"
                    data-consent-form="true"
                    data-consent-purpose="sales_demo_request"
                    data-consent-app-id="consent-test-app"
                    data-personal-data="name,workEmail,phone,companyName,jobTitle,companySize,message"
                    data-data-category="Identity Data,Contact Data"
                >

                    {/* Two Columns */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3">

                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-1 block text-sm font-medium text-[#26332C]">
                                Name
                            </label>

                            <input
                                type="text"
                                id="name"
                                placeholder="Enter your name"
                                {...register("name", validations.name)}
                                className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                            <p className="mt-1 min-h-[16px] text-xs text-red-500">
                                {errors.name?.message}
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
                                placeholder="Enter your work email"
                                {...register("workEmail", validations.workEmail)}
                                className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                            <p className="mt-1 min-h-[16px] text-xs text-red-500">
                                {errors.workEmail?.message}
                            </p>
                        </div>

                        {/* Phone */}
                        <div>
                            <label
                                htmlFor="phone"
                                className="mb-1 block text-sm font-medium text-[#26332C]">
                                Phone
                            </label>

                            <input
                                type="tel"
                                id="phone"
                                placeholder="Enter your phone number"
                                {...register("phone", validations.phone)}
                                className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                            <p className="mt-1 min-h-[16px] text-xs text-red-500">
                                {errors.phone?.message}
                            </p>
                        </div>

                        {/* Company Name */}
                        <div>
                            <label
                                htmlFor="companyName"
                                className="mb-1 block text-sm font-medium text-[#26332C]">
                                Company Name
                            </label>

                            <input
                                type="text"
                                id="companyName"
                                placeholder="Enter your company name"
                                {...register("companyName", validations.companyName)}
                                className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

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
                                placeholder="Enter your job title"
                                {...register("jobTitle", validations.jobTitle)}
                                className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                            <p className="mt-1 min-h-[16px] text-xs text-red-500">
                                {errors.jobTitle?.message}
                            </p>
                        </div>

                        {/* Company Size */}
                        <div>
                            <label
                                htmlFor="companySize"
                                className="mb-1 block text-sm font-medium text-[#26332C]">
                                Company Size
                            </label>

                            <select
                                id="companySize"
                                {...register("companySize", validations.companySize)}
                                className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]">
                                <option value="">Select company size</option>
                                <option value="1-10">1-10 employees</option>
                                <option value="11-50">11-50 employees</option>
                                <option value="51-200">51-200 employees</option>
                                <option value="201-500">201-500 employees</option>
                                <option value="501-1000">501-1000 employees</option>
                                <option value="1000+">1000+ employees</option>
                            </select>

                            <p className="mt-1 min-h-[16px] text-xs text-red-500">
                                {errors.companySize?.message}
                            </p>
                        </div>

                        {/* Message */}
                        <div className="md:col-span-2">
                            <label
                                htmlFor="message"
                                className="mb-1 block text-sm font-medium text-[#26332C]">
                                Message
                            </label>

                            <textarea
                                id="message"
                                rows="3"
                                placeholder="Tell us what you would like to know..."
                                {...register("message", validations.message)}
                                className="w-full resize-none rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                            <p className="mt-1 min-h-[16px] text-xs text-red-500">
                                {errors.message?.message}
                            </p>
                        </div>

                    </div>

                    {/* Required Consent */}
                    <div className="rounded-md border border-[#D8E5DC] bg-[#EEF5F0] p-3">

                        <div className="flex items-start gap-2">

                            <input
                                type="checkbox"
                                id="consent"
                                {...register("consent", validations.consent)}
                                className="mt-1 h-4 w-4 accent-[#3F8F5B]" />

                            <label
                                htmlFor="consent"
                                className="text-xs leading-5 text-[#526058]">
                                I agree to the processing of my information
                                for contacting me regarding the product demo.
                            </label>

                        </div>

                        <p className="mt-1 text-xs text-red-500">
                            {errors.consent?.message}
                        </p>

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                        Request Demo
                    </button>

                </form>

            </div>
        </div>
    );
};

export default RequestDemo;