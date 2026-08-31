import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
    getBankDetails,
    createBankDetails,
    updateBankDetails,
    deleteBankDetails,
} from "../lib/api";
import { submitWithConsent } from "../consent-sdk/consentSDK";

const PERSONAL_DATA = "accountHolderName,bankName,accountNumber,ifscCode,accountType";
const DATA_CATEGORY = "Financial Profile Data";

const BankDetailsVerification = () => {
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
    const [mode, setMode] = useState("loading"); // loading | add | edit
    const [banner, setBanner] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const load = () => {
        setMode("loading");
        getBankDetails()
            .then((res) => {
                reset({
                    accountHolderName: res.bank.accountHolderName,
                    bankName: res.bank.bankName,
                    accountNumber: "", // never re-populate the raw number; only masked value is shown
                    ifscCode: res.bank.ifscCode,
                    accountType: res.bank.accountType,
                });
                setMode("edit");
            })
            .catch((error) => {
                if (error.status === 404) {
                    reset({});
                    setMode("add");
                } else {
                    setMode("add");
                    setBanner({ type: "error", text: error.message });
                }
            });
    };

    useEffect(load, []);

    const onSubmit = async (data) => {
        setBanner(null);
        try {
            await submitWithConsent(
                {
                    purpose: "bank_account_processing",
                    dataCategory: DATA_CATEGORY.split(","),
                    source: "Bank Details Form",
                },
                async () => {
                    const res = mode === "edit" ? await updateBankDetails(data) : await createBankDetails(data);
                    setBanner({ type: "success", text: res.message });
                    load();
                }
            );
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        }
    };

    const onDelete = async () => {
        setBanner(null);
        setDeleting(true);
        try {
            const res = await deleteBankDetails();
            setBanner({ type: "success", text: res.message });
            reset({});
            setMode("add");
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setDeleting(false);
        }
    };

    if (mode === "loading") {
        return <div className="min-h-screen bg-gray-100 flex items-center justify-center text-sm text-slate-500">Loading…</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-6">

            <div className="w-full max-w-2xl rounded-xl bg-white px-6 py-4 shadow-lg border border-[#D8E5DC]">

                {/* Heading */}
                <div className="mb-4 text-center">
                    <h1 className="text-2xl font-bold text-[#26332C]">
                        Bank Verification
                    </h1>

                    <p className="mt-1 text-sm text-[#68756E]">
                        {mode === "edit"
                            ? "Your bank details on file. Edit and re-submit to update, or delete to remove them."
                            : "Enter your bank details to complete verification."}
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
                    className="space-y-3"
                    data-consent-form="true"
                    data-consent-purpose="bank_account_processing"
                    data-consent-app-id="consent-test-app"
                    data-personal-data={PERSONAL_DATA}
                    data-data-category={DATA_CATEGORY}
                >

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
                            Account Number {mode === "edit" && <span className="text-xs font-normal text-[#68756E]">(re-enter to change)</span>}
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
                        disabled={isSubmitting}
                        className="w-full rounded-md bg-[#3F8F5B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40 disabled:opacity-60">
                        {isSubmitting ? "Saving…" : mode === "edit" ? "Save Changes" : "Verify Bank Details"}
                    </button>

                    {mode === "edit" && (
                        <button
                            type="button"
                            disabled={deleting}
                            onClick={onDelete}
                            className="w-full rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60">
                            {deleting ? "Deleting…" : "Delete Bank Details"}
                        </button>
                    )}

                </form>

            </div>
        </div>
    );
};

export default BankDetailsVerification;
