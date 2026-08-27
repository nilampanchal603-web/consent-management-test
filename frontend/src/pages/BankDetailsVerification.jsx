import React from "react";
import { useForm } from "react-hook-form";

const BankDetailsVerification = () => {

    const { register, handleSubmit, formState: { errors }, } = useForm();

    const onSubmit = (data) => {
        console.log(data);
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-6">

            <div className="w-full max-w-2xl rounded-xl bg-white px-6 py-4 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <div className="mb-4 text-center">
                    <h1 className="text-2xl font-bold text-[#26332C]">
                        Bank Verification
                    </h1>

                    <p className="mt-1 text-sm text-[#68756E]">
                        Enter your bank details to complete verification.
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" >

                    {/* Account Holder Name */}
                    <div>
                        <label
                            htmlFor="accountHolderName"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Account Holder Name
                        </label>

                        <input
                            type="text"
                            id="accountHolderName"
                            placeholder="Enter account holder name"
                            {...register("accountHolderName", {
                                required: "Account holder name is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.accountHolderName?.message}
                        </p>
                    </div>

                    {/* Bank Name */}
                    <div>
                        <label
                            htmlFor="bankName"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Bank Name
                        </label>

                        <input
                            type="text"
                            id="bankName"
                            placeholder="Enter bank name"
                            {...register("bankName", {
                                required: "Bank name is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.bankName?.message}
                        </p>
                    </div>

                    {/* Account Number */}
                    <div>
                        <label
                            htmlFor="accountNumber"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Account Number
                        </label>

                        <input
                            type="text"
                            id="accountNumber"
                            placeholder="Enter account number"
                            {...register("accountNumber", {
                                required: "Account number is required",
                                pattern: {
                                    value: /^[0-9]{9,18}$/,
                                    message: "Enter a valid account number",
                                },
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.accountNumber?.message}
                        </p>
                    </div>

                    {/* IFSC Code */}
                    <div>
                        <label
                            htmlFor="ifscCode"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            IFSC Code
                        </label>

                        <input
                            type="text"
                            id="ifscCode"
                            placeholder="Enter IFSC code"
                            maxLength={11}
                            {...register("ifscCode", {
                                required: "IFSC code is required",
                                pattern: {
                                    value: /^[A-Z]{4}0[A-Z0-9]{6}$/,
                                    message: "Enter a valid IFSC code",
                                },
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] placeholder:text-[#98A39D] uppercase outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]"/>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.ifscCode?.message}
                        </p>
                    </div>

                    {/* Account Type */}
                    <div>
                        <label
                            htmlFor="accountType"
                            className="mb-1 block text-sm font-medium text-[#26332C]">
                            Account Type
                        </label>

                        <select
                            id="accountType"
                            {...register("accountType", {
                                required: "Account type is required",
                            })}
                            className="w-full rounded-md border border-[#C9D6CE] bg-white px-3 py-2 text-sm text-[#26332C] outline-none transition focus:border-[#3F8F5B] focus:ring-1 focus:ring-[#3F8F5B]">
                            <option value="">Select account type</option>
                            <option value="savings">Savings Account</option>
                            <option value="current">Current Account</option>
                        </select>

                        <p className="mt-1 min-h-[16px] text-xs text-red-500">
                            {errors.accountType?.message}
                        </p>
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="w-full rounded-md bg-[#3F8F5B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                        Verify Bank Details
                    </button>

                </form>

            </div>
        </div>
    );
};

export default BankDetailsVerification;