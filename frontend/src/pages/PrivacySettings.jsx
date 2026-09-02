import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listConsents, requestMyData, requestAccountDeletion } from "../lib/api";
import { CONSENT_PURPOSES } from "../consent-sdk/purposes";

const dataCategories = [
    { title: "Identity Data", description: "Name, date of birth, gender, government IDs" },
    { title: "Contact Data", description: "Email, phone number, address" },
    { title: "Employment Data", description: "Company, job title, employee ID" },
    { title: "Professional Data", description: "Job title, employment type" },
    { title: "Financial Profile Data", description: "Bank details, income range" },
    { title: "Government ID Data", description: "Aadhaar, PAN, and other identity documents" },
    { title: "Marketing Data", description: "Channel preferences, campaign responses" },
];

const StatusPill = ({ status }) => {
    const styles = {
        granted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        not_set: "bg-slate-100 text-slate-600 ring-slate-500/20",
        withdrawn: "bg-red-50 text-red-700 ring-red-600/20",
    };
    const labels = { granted: "Granted", not_set: "Not set", withdrawn: "Withdrawn" };
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status] || styles.not_set}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {labels[status] || status}
        </span>
    );
};

const Section = ({ title, description, children }) => (
    <section className="border-t border-slate-200 py-6 first:border-t-0 first:pt-0">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        <div className="mt-4">{children}</div>
    </section>
);

const PrivacySettings = () => {
    const [records, setRecords] = useState({});
    const [loading, setLoading] = useState(true);
    const [noticeOpen, setNoticeOpen] = useState(false);

    // Request Data
    const [dataBusy, setDataBusy] = useState(false);
    const [dataResult, setDataResult] = useState(null); // { type, text, payload? }

    // Delete Account
    const [deleteConfirm, setDeleteConfirm] = useState("");
    const [deleteBusy, setDeleteBusy] = useState(false);
    const [deleteResult, setDeleteResult] = useState(null); // { type, text }

    const handleRequestData = async () => {
        setDataBusy(true);
        setDataResult(null);
        try {
            const res = await requestMyData();
            setDataResult({
                type: "success",
                text: res.message || "Data request recorded.",
                payload: res.data,
            });
        } catch (error) {
            setDataResult({ type: "error", text: error.message || "Failed to request data" });
        } finally {
            setDataBusy(false);
        }
    };

    const downloadData = () => {
        if (!dataResult?.payload) return;
        const blob = new Blob([JSON.stringify(dataResult.payload, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "my-data.json";
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleDeleteAccount = async () => {
        setDeleteBusy(true);
        setDeleteResult(null);
        try {
            const res = await requestAccountDeletion();
            setDeleteResult({ type: "success", text: res.message || "Account deletion requested." });
        } catch (error) {
            setDeleteResult({ type: "error", text: error.message || "Failed to request account deletion" });
        } finally {
            setDeleteBusy(false);
        }
    };

    useEffect(() => {
        listConsents()
            .then((res) => {
                const byPurpose = {};
                for (const c of res.consents || []) byPurpose[c.purpose] = c;
                setRecords(byPurpose);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-2xl">

                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Privacy Settings
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Review your privacy notice, manage consent, and control your personal data.
                    </p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                    {/* Privacy Notice */}
                    <Section
                        title="Privacy Notice"
                        description="How we collect, use, and protect your personal data."
                    >
                        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 text-sm text-slate-600">
                                <p className="font-medium text-slate-800">Current version: v1.0</p>
                                <p className="mt-0.5">Applies to every consent purpose listed below</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setNoticeOpen((v) => !v)}
                                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:w-auto"
                            >
                                {noticeOpen ? "Hide Privacy Notice" : "View Privacy Notice"}
                            </button>
                        </div>
                        {noticeOpen && (
                            <p className="mt-3 rounded-lg bg-slate-50 p-4 text-xs leading-5 text-slate-600">
                                We collect only the data you provide through each form on this site, for the
                                specific purpose disclosed at the point of collection (shown as the Purpose ID on
                                the Consent Settings page). You can grant or withdraw consent for any purpose at
                                any time; withdrawing consent may disable the related feature.
                            </p>
                        )}
                    </Section>

                    {/* Consent Settings summary */}
                    <Section
                        title="Consent Settings"
                        description="Your current consent status for each processing purpose."
                    >
                        {loading ? (
                            <p className="text-sm text-slate-500">Loading…</p>
                        ) : (
                            <ul className="divide-y divide-slate-200">
                                {CONSENT_PURPOSES.map((purpose) => (
                                    <li
                                        key={purpose.id}
                                        className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-900">{purpose.label}</p>
                                            <p className="mt-0.5 text-sm text-slate-500">{purpose.description}</p>
                                        </div>
                                        <StatusPill status={records[purpose.id]?.status || "not_set"} />
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Link
                            to="/settings/consents"
                            className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 sm:w-auto"
                        >
                            Manage Consent Settings
                        </Link>
                    </Section>

                    {/* Data Collection Categories */}
                    <Section
                        title="Data Collection Categories"
                        description="Types of personal data we may collect and process."
                    >
                        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {dataCategories.map((item) => (
                                <li
                                    key={item.title}
                                    className="rounded-xl border border-slate-200 bg-white p-3.5"
                                >
                                    <p className="text-sm font-medium text-slate-900">{item.title}</p>
                                    <p className="mt-0.5 text-sm text-slate-500">{item.description}</p>
                                </li>
                            ))}
                        </ul>
                    </Section>

                    {/* Withdraw Consent */}
                    <section className="mt-6 rounded-xl border border-red-200 bg-red-50/50 p-5">
                        <h2 className="text-base font-semibold tracking-tight text-red-800">
                            Withdraw Consent
                        </h2>
                        <p className="mt-1 text-sm text-red-700/80">
                            Withdraw consent for any processing purpose from the Consent Settings page. Some
                            features may stop working. Every change is recorded.
                        </p>
                        <Link
                            to="/settings/consents"
                            className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 shadow-sm transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:w-auto"
                        >
                            Go to Consent Settings
                        </Link>
                    </section>

                    {/* Request Data */}
                    <Section
                        title="Request Data"
                        description="Get a copy of all personal data we hold about you."
                    >
                        <button
                            type="button"
                            onClick={handleRequestData}
                            disabled={dataBusy}
                            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 sm:w-auto"
                        >
                            {dataBusy ? "Requesting…" : "Request My Data"}
                        </button>

                        {dataResult && (
                            <div
                                className={`mt-3 rounded-lg px-4 py-3 text-sm ${
                                    dataResult.type === "success"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-red-50 text-red-600"
                                }`}
                            >
                                <p>{dataResult.text}</p>
                                {dataResult.payload && (
                                    <button
                                        type="button"
                                        onClick={downloadData}
                                        className="mt-2 inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50"
                                    >
                                        Download my-data.json
                                    </button>
                                )}
                            </div>
                        )}
                    </Section>

                    {/* Delete Account */}
                    <section className="mt-6 rounded-xl border border-red-200 bg-red-50/50 p-5">
                        <h2 className="text-base font-semibold tracking-tight text-red-800">
                            Delete Account
                        </h2>
                        <p className="mt-1 text-sm text-red-700/80">
                            Request deletion of your account and personal data. This action cannot be
                            undone. Type <span className="font-semibold">DELETE</span> to confirm.
                        </p>
                        <input
                            type="text"
                            value={deleteConfirm}
                            onChange={(e) => setDeleteConfirm(e.target.value)}
                            placeholder="DELETE"
                            className="mt-3 w-full rounded-lg border border-red-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 sm:max-w-xs"
                        />
                        <div>
                            <button
                                type="button"
                                onClick={handleDeleteAccount}
                                disabled={deleteBusy || deleteConfirm !== "DELETE"}
                                className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                {deleteBusy ? "Submitting…" : "Delete My Account"}
                            </button>
                        </div>

                        {deleteResult && (
                            <div
                                className={`mt-3 rounded-lg px-4 py-3 text-sm ${
                                    deleteResult.type === "success"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-red-50 text-red-600"
                                }`}
                            >
                                {deleteResult.text}
                            </div>
                        )}
                    </section>

                </div>
            </div>
        </div>
    );
};

export default PrivacySettings;
