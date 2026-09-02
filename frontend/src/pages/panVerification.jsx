import React from "react";
import { useForm } from "react-hook-form";
import { submitPan } from "../lib/api";


const PanVerification = () => {

    const { register, handleSubmit, reset, formState: { errors }, } = useForm();

   const onSubmit = async (data) => {
    try {
        const result = await submitPan({
            panNumber: data.panNumber,
            fullName: data.fullName,
            consentAccepted: data.consentAccepted === true,
            // Map the checkbox to the field the consent middleware
            // (requireConsent) reads. Consent validation is not bypassed.
            consent: data.consentAccepted === true,
        });

        console.log("PAN API Response:", result);

        alert(
            `PAN submitted successfully!`
        );

        reset();

    } catch (error) {
        console.error("PAN API Error:", error);

        alert(error.message || "PAN verification failed.");
    }
};

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-8">

            <div className="w-full max-w-xl rounded-xl bg-white px-6 py-6 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold text-[#26332C]">
                        PAN Verification
                    </h1>

                    <p className="mt-1 text-sm text-[#68756E]">
                        Enter your PAN details to complete verification.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-4"
                    data-consent-form="true"
                    data-consent-purpose="kyc_pan_verification"
                    data-consent-app-id="consent-test-app"
                    data-personal-data="panNumber,fullName"
                    data-data-category="Identity Data,Government ID Data"
                >

                    {/* PAN Number */}
                    <div>
                        <label
                            htmlFor="panNumber"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            PAN Number
                        </label>

                        <input
                            type="text"
                            id="panNumber"
                            placeholder="Enter your PAN number"
                            maxLength={10}
                            {...register("panNumber", {
                                required: "PAN number is required",
                                pattern: {
                                    value: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                                    message: "Enter a valid PAN number",
                                },
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.panNumber?.message}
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
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2.5 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]" />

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
                                    required: "Consent is required for PAN verification",
                                })}
                                className="mt-1 h-4 w-4 accent-[#3F8F5B]" />

                            <label
                                htmlFor="consentAccepted"
                                className="text-xs leading-5 text-[#526058]">
                                I consent to the verification of my PAN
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
                        Verify PAN
                    </button>

                </form>

            </div>
        </div>
    );
};

export default PanVerification;