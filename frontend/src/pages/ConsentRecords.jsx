import { useEffect, useState } from "react";
import { listConsents } from "../lib/api";
import { requestConsent, withdrawConsent } from "../consent-sdk/consentSDK";
import { CONSENT_PURPOSES } from "../consent-sdk/purposes";

const StatusPill = ({ status }) => {
    const styles = {
        granted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        withdrawn: "bg-red-50 text-red-700 ring-red-600/20",
        not_set: "bg-slate-100 text-slate-600 ring-slate-500/20",
    };
    const labels = { granted: "Granted", withdrawn: "Withdrawn", not_set: "Not set" };
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status] || styles.not_set}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {labels[status] || status}
        </span>
    );
};

const formatDate = (iso) => (iso ? new Date(iso).toLocaleString() : "—");

const ConsentRecords = () => {
    const [records, setRecords] = useState({}); // purpose -> record
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(null);
    const [banner, setBanner] = useState(null);

    const load = () => {
        setLoading(true);
        listConsents()
            .then((res) => {
                const byPurpose = {};
                for (const c of res.consents || []) byPurpose[c.purpose] = c;
                setRecords(byPurpose);
            })
            .catch((error) => setBanner({ type: "error", text: error.message }))
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const handleGrant = async (purpose) => {
        setBusy(purpose.id);
        setBanner(null);
        try {
            await requestConsent({
                purpose: purpose.id,
                dataCategory: purpose.dataCategories,
                source: "Consent Settings",
            });
            setBanner({ type: "success", text: `${purpose.label} consent granted` });
            load();
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setBusy(null);
        }
    };

    const handleWithdraw = async (purpose) => {
        setBusy(purpose.id);
        setBanner(null);
        try {
            await withdrawConsent({ purpose: purpose.id, dataCategory: purpose.dataCategories });
            setBanner({ type: "success", text: `${purpose.label} consent withdrawn` });
            load();
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setBusy(null);
        }
    };

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-5xl">

                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Consent Settings
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Review, grant, or withdraw consent for each processing purpose.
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

                {loading ? (
                    <p className="text-sm text-slate-500">Loading…</p>
                ) : (
                    <div className="space-y-3">
                        {CONSENT_PURPOSES.map((purpose) => {
                            const record = records[purpose.id];
                            const status = record?.status || "not_set";
                            const isBusy = busy === purpose.id;

                            return (
                                <div
                                    key={purpose.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h2 className="text-sm font-semibold text-slate-900">{purpose.label}</h2>
                                                <StatusPill status={status} />
                                            </div>
                                            <p className="mt-1 text-sm text-slate-500">{purpose.description}</p>
                                            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-400 sm:grid-cols-4">
                                                <div><dt className="inline">Purpose ID: </dt><dd className="inline font-mono">{purpose.id}</dd></div>
                                                <div><dt className="inline">Consent: </dt><dd className="inline">{formatDate(record?.consentDate)}</dd></div>
                                                <div><dt className="inline">Withdrawn: </dt><dd className="inline">{formatDate(record?.withdrawalDate)}</dd></div>
                                                <div><dt className="inline">Notice: </dt><dd className="inline">{record?.noticeVersion || "—"}</dd></div>
                                            </dl>
                                        </div>

                                        <div className="flex shrink-0 gap-2">
                                            {status !== "granted" && (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleGrant(purpose)}
                                                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                                                >
                                                    {isBusy ? "…" : "Grant"}
                                                </button>
                                            )}
                                            {status === "granted" && (
                                                <button
                                                    type="button"
                                                    disabled={isBusy}
                                                    onClick={() => handleWithdraw(purpose)}
                                                    className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm transition hover:bg-red-50 disabled:opacity-60"
                                                >
                                                    {isBusy ? "…" : "Withdraw"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>
        </div>
    );
};

export default ConsentRecords;
