import { useEffect, useState } from "react";
import {
    getSession,
    listConsents,
    grantConsentByPurpose,
    withdrawConsentByPurpose,
} from "../lib/api";
import { CONSENT_PURPOSES, getPurpose } from "../consent-sdk/purposes";
import ConsentNotice from "../components/ConsentNotice";

// Purposes the app treats as mandatory (mirrors the always-true consent boxes
// on the signup wizard). Only affects the Required/Optional label in the modal.
const REQUIRED_PURPOSES = new Set(["account_creation"]);

const StatusPill = ({ status }) => {
    const styles = {
        granted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
        withdrawn: "bg-red-50 text-red-700 ring-red-600/20",
        pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
        not_set: "bg-slate-100 text-slate-600 ring-slate-500/20",
    };
    const labels = {
        granted: "Granted",
        withdrawn: "Withdrawn",
        pending: "Pending",
        not_set: "Not set",
    };
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                styles[status] || styles.not_set
            }`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {labels[status] || status}
        </span>
    );
};

const formatDate = (iso) => (iso ? new Date(iso).toLocaleString() : "—");

const ConsentRecords = () => {
    const session = getSession();

    const [records, setRecords] = useState({}); // purpose -> record
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(null);
    const [banner, setBanner] = useState(null);
    const [noticeFor, setNoticeFor] = useState(null); // purposeId whose consent modal is open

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

    const handleGrant = async (purposeId) => {
        setBusy(purposeId);
        setBanner(null);
        try {
            const meta = getPurpose(purposeId);
            await grantConsentByPurpose(purposeId, {
                source: meta?.source || "Consent Settings",
                dataCategories: meta?.dataCategories || [],
            });
            setBanner({ type: "success", text: `${meta?.label || purposeId} consent granted` });
            load();
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setBusy(null);
        }
    };

    const handleWithdraw = async (purposeId) => {
        setBusy(purposeId);
        setBanner(null);
        try {
            await withdrawConsentByPurpose(purposeId);
            setBanner({
                type: "success",
                text: `${getPurpose(purposeId)?.label || purposeId} consent withdrawn`,
            });
            load();
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setBusy(null);
        }
    };

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto w-full max-w-6xl">

                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        My Consents
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Review, grant, or withdraw consent for each processing purpose
                        {session?.email ? ` for ${session.email}` : ""}.
                    </p>
                </div>

                {banner && (
                    <div
                        className={`mb-4 rounded-md px-3 py-2 text-sm ${
                            banner.type === "success"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                {loading ? (
                    <p className="text-sm text-slate-500">Loading…</p>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <table className="min-w-full divide-y divide-slate-200 text-sm">
                            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Purpose</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Consent Date</th>
                                    <th className="px-4 py-3">Withdrawal Date</th>
                                    <th className="px-4 py-3">Notice Version</th>
                                    <th className="px-4 py-3">Source</th>
                                    <th className="px-4 py-3">Application</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {CONSENT_PURPOSES.map((purpose) => {
                                    const record = records[purpose.id];
                                    const status = record?.status || "not_set";
                                    const isBusy = busy === purpose.id;

                                    return (
                                        <tr key={purpose.id} className="align-top">
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-slate-900">
                                                    {purpose.label}
                                                </div>
                                                <div className="font-mono text-xs text-slate-400">
                                                    {purpose.id}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusPill status={status} />
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {formatDate(record?.consentDate)}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {formatDate(record?.withdrawalDate)}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {record?.noticeVersion || "—"}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {record?.source || "—"}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {record?.application || "—"}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                {status === "granted" ? (
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => handleWithdraw(purpose.id)}
                                                        className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 shadow-sm transition hover:bg-red-50 disabled:opacity-60"
                                                    >
                                                        {isBusy ? "…" : "Withdraw Consent"}
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled={isBusy}
                                                        onClick={() => setNoticeFor(purpose.id)}
                                                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                                                    >
                                                        {isBusy ? "…" : "Grant Consent"}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {noticeFor && (
                    <ConsentNotice
                        purposeId={noticeFor}
                        required={REQUIRED_PURPOSES.has(noticeFor)}
                        privacyNoticeUrl="/settings/privacy"
                        onAccept={async () => {
                            await handleGrant(noticeFor);
                            setNoticeFor(null);
                        }}
                        onReject={() => setNoticeFor(null)}
                    />
                )}

            </div>
        </div>
    );
};

export default ConsentRecords;
