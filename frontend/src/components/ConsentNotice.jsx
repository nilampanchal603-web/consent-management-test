import { useEffect, useState } from "react";
import { getPurpose } from "../consent-sdk/purposes";

/**
 * PRD Section 35 — reusable Consent Modal / notice.
 *
 * Presentational only: it renders the purpose notice and calls back to the
 * parent. It does NOT talk to the consent API itself — the parent wires
 * `onAccept` / `onReject` to the existing consent SDK / endpoints, so no
 * consent API, form, validation or backend behaviour changes here.
 *
 * Props:
 *   purposeId          {string}   required — a purpose id from purposes.js
 *   purposeTitle       {string}   optional — overrides the registry label
 *   purposeDescription {string}   optional — overrides the registry description
 *   dataCategories     {string[]} optional — overrides the registry categories
 *   required           {boolean}  optional — show "Required" vs "Optional"
 *   privacyNoticeUrl   {string}   optional — link target (default /settings/privacy)
 *   onAccept           {() => void | Promise} called when the user clicks Allow
 *   onReject           {() => void | Promise} called on Reject / Esc / backdrop
 */
const ConsentNotice = ({
    purposeId,
    purposeTitle,
    purposeDescription,
    dataCategories,
    required = false,
    privacyNoticeUrl,
    onAccept,
    onReject,
}) => {
    const meta = getPurpose(purposeId) || {};

    const title = purposeTitle || meta.label || purposeId || "Consent";
    const description =
        purposeDescription ||
        meta.description ||
        "We need your consent to process your data for this purpose.";
    const categories =
        (dataCategories && dataCategories.length ? dataCategories : meta.dataCategories) || [];
    const noticeHref = privacyNoticeUrl || "/settings/privacy";

    const [busy, setBusy] = useState(null); // "accept" | "reject" | null

    const run = async (kind, fn) => {
        if (busy) return;
        setBusy(kind);
        try {
            await fn?.();
        } finally {
            setBusy(null);
        }
    };

    const reject = () => run("reject", onReject);
    const accept = () => run("accept", onAccept);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") reject();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-6"
            onClick={reject}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="consent-notice-title"
                className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-3">
                    <h2
                        id="consent-notice-title"
                        className="text-base font-semibold tracking-tight text-slate-900"
                    >
                        {title}
                    </h2>
                    <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                            required
                                ? "bg-amber-50 text-amber-700 ring-amber-600/20"
                                : "bg-slate-100 text-slate-600 ring-slate-500/20"
                        }`}
                    >
                        {required ? "Required" : "Optional"}
                    </span>
                </div>

                <p className="mt-2 text-sm text-slate-600">{description}</p>

                {categories.length > 0 && (
                    <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Data collected
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                            {categories.map((cat) => (
                                <li
                                    key={cat}
                                    className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                                >
                                    {cat}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <p className="mt-4 text-xs text-slate-500">
                    <span className="font-mono text-slate-400">{purposeId}</span>
                    {" · "}
                    <a
                        href={noticeHref}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                        View Privacy Notice
                    </a>
                </p>

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={reject}
                        disabled={busy !== null}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:opacity-60"
                    >
                        {busy === "reject" ? "…" : "Reject"}
                    </button>
                    <button
                        type="button"
                        onClick={accept}
                        disabled={busy !== null}
                        className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {busy === "accept" ? "Saving…" : "Allow"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConsentNotice;
