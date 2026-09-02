import React, { useEffect, useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { listConsents } from "../lib/api";

// Map a purpose's *current* consent status to the KYC card's display label.
// Only a currently `granted` consent counts as Verified — a missing or
// `withdrawn` consent (and anything else) shows as Pending. This is display
// mapping only; the stored ConsentRecord status is never changed.
const toDisplayStatus = (consentStatus) =>
    consentStatus === "granted" ? "Verified" : "Pending";

const StatusBadge = ({ status }) =>
    status === "Verified" ? (
        <span className="rounded-full bg-[#EEF5F0] px-3 py-1 text-xs font-medium text-[#3F8F5B]">
            Verified
        </span>
    ) : (
        <span className="rounded-full bg-[#FFF7E6] px-3 py-1 text-xs font-medium text-[#B7791F]">
            Pending
        </span>
    );

const Kyc = () => {
    // consent status keyed by purpose id; unknown purpose => undefined => Pending
    const [consentStatus, setConsentStatus] = useState({});

    useEffect(() => {
        let active = true;
        listConsents()
            .then((res) => {
                if (!active) return;
                const map = {};
                for (const c of res.consents || []) map[c.purpose] = c.status;
                setConsentStatus(map);
            })
            .catch(() => {
                // On failure, leave everything Pending (safe default).
                if (active) setConsentStatus({});
            });
        return () => {
            active = false;
        };
    }, []);

    const aadhaarStatus = toDisplayStatus(consentStatus.kyc_aadhaar_verification);
    const panStatus = toDisplayStatus(consentStatus.kyc_pan_verification);
    const bankStatus = toDisplayStatus(consentStatus.bank_account_processing);

    return (
        <div className="min-h-screen bg-gray-100 px-4 py-8 pt-20">

            <div className="mx-auto w-full max-w-5xl">

                {/* Heading */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-[#26332C]">
                        KYC Verification
                    </h1>

                    <p className="mt-1 text-sm text-[#68756E]">
                        Complete your identity and bank verification.
                    </p>
                </div>

                {/* Verification Cards */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

                    {/* Aadhaar Verification */}
                    <div className="rounded-xl border border-[#D8E5DC] bg-white p-5 shadow-sm">

                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-[#26332C]">
                                Aadhaar Verification
                            </h2>

                            <StatusBadge status={aadhaarStatus} />
                        </div>

                        <p className="mb-2 text-xs text-[#68756E]">
                            Aadhaar Number
                        </p>

                        <p className="text-sm font-medium text-[#26332C]">
                            XXXX XXXX 1234
                        </p>

                        <Link
                            to="/kyc/aadhaar"
                            className="mt-5 block w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-center text-sm font-semibold text-white transition duration-200 hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                            Verify Now
                        </Link>

                    </div>

                    {/* PAN Verification */}
                    <div className="rounded-xl border border-[#D8E5DC] bg-white p-5 shadow-sm">

                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-[#26332C]">
                                PAN Verification
                            </h2>

                            <StatusBadge status={panStatus} />
                        </div>

                        <p className="mb-2 text-xs text-[#68756E]">
                            PAN Number
                        </p>

                        <p className="text-sm font-medium text-[#26332C]">
                            ABCXX1234X
                        </p>

                         <Link
                            to="/kyc/pan"
                            className="mt-5 block w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-center text-sm font-semibold text-white transition duration-200 hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                            Verify Now
                        </Link>

                    </div>

                    {/* Bank Verification */}
                    <div className="rounded-xl border border-[#D8E5DC] bg-white p-5 shadow-sm">

                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-[#26332C]">
                                Bank Verification
                            </h2>

                            <StatusBadge status={bankStatus} />
                        </div>

                        <p className="mb-2 text-xs text-[#68756E]">
                            Account Number
                        </p>

                        <p className="text-sm font-medium text-[#26332C]">
                            XXXX XXXX 5678
                        </p>

                       <Link
                            to="/kyc/bank-details"
                            className="mt-5 block w-full rounded-md bg-[#3F8F5B] px-4 py-2.5 text-center text-sm font-semibold text-white transition duration-200 hover:bg-[#347A4D] focus:outline-none focus:ring-2 focus:ring-[#3F8F5B]/40">
                            Verify Now
                        </Link>

                    </div>

                </div>

                <Outlet />

            </div>

        </div>
    );
};

export default Kyc;
