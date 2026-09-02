import React from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { apiFetch } from "../lib/api";

const AadhaarVerification = () => {

    const { register, handleSubmit, reset, formState: { errors }, } = useForm();

   const onSubmit = async (data) => {
    try {
        const response = await apiFetch("/api/kyc/aadhaar", {
            method: "POST",
            body: {
                ...data,
                // Map the form's checkbox to the field the consent middleware
                // (requireConsent) reads. The controller still checks
                // consentAccepted, so validation is not bypassed.
                consent: data.consentAccepted === true,
            },
        });

        console.log(response);

        alert("Aadhaar submitted successfully");

        reset();
    } catch (error) {
        console.error(error);

        alert(error.message || "Failed to submit Aadhaar verification");
    }
};

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-8">

            <div className="w-full max-w-xl rounded-xl bg-white px-6 py-6 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold text-[#26332C]">
                        Aadhaar Verification
                    </h1>

                    <p className="mt-1 text-sm text-[#68756E]">
                        Enter your Aadhaar details to complete verification.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-4"
                    data-consent-form="true"
                    data-consent-purpose="kyc_aadhaar_verification"
                    data-consent-app-id="consent-test-app"
                    data-personal-data="aadhaarNumber,fullName"
                    data-data-category="Identity Data,Government ID Data"
                >

                    {/* Aadhaar Number */}
                    <div>
                        <label
                            htmlFor="aadhaarNumber"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Aadhaar Number
                        </label>

                        <input
                            type="text"
                            id="aadhaarNumber"
                            placeholder="Enter your Aadhaar number"
                            maxLength={12}
                            {...register("aadhaarNumber", {
                                required: "Aadhaar number is required",
                                pattern: {
                                    value: /^[0-9]{12}$/,
                                    message: "Enter a valid 12-digit Aadhaar number",
                                },
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.aadhaarNumber?.message}
                        </p>
                    </div>

                    {/* Full Name */}
                    <div>
                        <label
                            htmlFor="fullName"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Full Name
                        </label>

                        <input
                            type="text"
                            id="fullName"
                            placeholder="Enter your full name"
                            {...register("fullName", {
                                required: "Full name is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.fullName?.message}
                        </p>
                    </div>

                    {/* Consent */}
                    <div className="rounded-md border border-[#D8E5DC] bg-[#EEF5F0] p-3">

                        <div className="flex items-start gap-2">

                            <input
                                type="checkbox"
                                id="consentAccepted"
                                {...register("consentAccepted", {
                                    required: "Consent is required for Aadhaar verification",
                                })}
                                className="mt-1 h-4 w-4 accent-[#3F8F5B]"/>

                            <label
                                htmlFor="consentAccepted"
                                className="text-xs leading-5 text-[#526058]">
                                I consent to the verification of my Aadhaar
                                details for identity verification purposes.
                            </label>

                        </div>

                        <p className="mt-1 text-xs text-red-500">
                            {errors.consentAccepted?.message}
                        </p>

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                        Verify Aadhaar
                    </button>

                </form>

            </div>
        </div>
    );
};

export default AadhaarVerification;