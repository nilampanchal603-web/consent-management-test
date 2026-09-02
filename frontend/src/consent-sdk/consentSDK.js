// Lightweight, framework-agnostic consent SDK.
//
// Contract:
//   Data attributes (set directly on any <form>):
//     data-consent-form        "true"          - marks the element as a tracked consent form
//     data-consent-purpose     "<purpose_id>"  - matches a backend requireConsent() purpose
//     data-consent-app-id      "<app_id>"      - which application/property this form belongs to
//     data-personal-data       "field,field"   - comma-separated personal data fields collected
//     data-data-category       "Cat A,Cat B"   - comma-separated data categories (GDPR-style)
//
//   Events (dispatched on `window` as CustomEvent, detail = form/consent metadata,
//   NEVER the actual field values the user typed):
//     form:detected      - a [data-consent-form] element appeared in the DOM
//     form:submitted     - a [data-consent-form] element was submitted
//
//   form:detected / form:submitted detail shape:
//     { url, formId, formName, purpose, appId, personalData[], dataCategory[],
//       fields: [{ name, type, personalData }] }
//   `fields` is structural only — input name + type + whether it is flagged as
//   personal data. Input .value is never read.
//     consent:requested  - a grant/withdraw call is about to be made
//     consent:granted    - the backend confirmed the consent as granted
//     consent:rejected   - the grant/withdraw call failed
//     consent:withdrawn  - the backend confirmed the consent as withdrawn
//
// SECURITY: this module never reads field values, never logs form data, and
// every dispatched event detail is limited to consent/form metadata.

import { grantConsentApi, withdrawConsentApi, listConsents } from "../lib/api";
import { APP_ID } from "./purposes";

const dispatch = (name, detail) => {
    window.dispatchEvent(new CustomEvent(name, { detail }));
};

const splitList = (raw) =>
    (raw || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

/**
 * Enumerate a form's inputs for discovery. STRUCTURE ONLY: input name + type,
 * plus whether the field is flagged as personal data via data-personal-data.
 * The input's .value is never read, so nothing the user typed can leak.
 */
const readFormFields = (formEl) => {
    const personal = new Set(splitList(formEl.dataset.personalData));

    // <form> exposes .elements; a non-form container marked data-consent-form
    // (e.g. a settings panel) is queried directly.
    const controls = formEl.elements
        ? Array.from(formEl.elements)
        : Array.from(formEl.querySelectorAll("input, select, textarea"));

    const seen = new Set();
    const fields = [];
    for (const el of controls) {
        const name = el.name || el.id;
        if (!name || seen.has(name)) continue;
        seen.add(name);
        fields.push({
            name,
            type: (el.type || el.tagName || "").toLowerCase(),
            personalData: personal.has(name),
        });
    }
    return fields;
};

const readFormMeta = (formEl) => ({
    url: typeof window !== "undefined" ? window.location.href : null,
    formId: formEl.id || null,
    formName: formEl.getAttribute("name") || null,
    purpose: formEl.dataset.consentPurpose || null,
    appId: formEl.dataset.consentAppId || APP_ID,
    personalData: splitList(formEl.dataset.personalData),
    dataCategory: splitList(formEl.dataset.dataCategory),
    fields: readFormFields(formEl),
});

const scanForms = (root = document) => {
    root.querySelectorAll("[data-consent-form]:not([data-consent-scanned])").forEach((formEl) => {
        formEl.setAttribute("data-consent-scanned", "true");
        dispatch("form:detected", readFormMeta(formEl));
    });
};

const handleSubmitCapture = (e) => {
    const formEl = e.target;
    if (formEl instanceof HTMLFormElement && formEl.hasAttribute("data-consent-form")) {
        dispatch("form:submitted", readFormMeta(formEl));
    }
};

let observer = null;

/**
 * Boots the SDK once for the whole app (called from main.jsx). Idempotent —
 * safe to call more than once (e.g. under React StrictMode double-invoke).
 */
export const initConsentSDK = () => {
    if (observer) return;

    scanForms();
    document.addEventListener("submit", handleSubmitCapture, true);

    observer = new MutationObserver(() => scanForms());
    observer.observe(document.body, { childList: true, subtree: true });
};

/**
 * Requests + grants consent for a purpose, then confirms it against the
 * backend's ConsentRecord store. Call this before invoking a
 * requireConsent()-gated feature API so the record already exists.
 */
export const requestConsent = async ({ purpose, appId = APP_ID, personalData, dataCategory, source, noticeVersion }) => {
    const detail = { purpose, appId, personalData, dataCategory };
    dispatch("consent:requested", detail);

    try {
        const result = await grantConsentApi({
            purpose,
            source,
            noticeVersion,
            dataCategories: dataCategory,
        });
        dispatch("consent:granted", { ...detail, consent: result.consent });
        return result;
    } catch (error) {
        dispatch("consent:rejected", { ...detail, message: error.message });
        throw error;
    }
};

/**
 * Records consent for a purpose. Alias of requestConsent() — with the current
 * demo backend, "requesting" a grant IS the record step (a ConsentRecord row is
 * created via POST /api/consents/grant). Kept as a separate named export so
 * callers/PRD Section 26 can talk about "recording" consent explicitly, and so a
 * future real Consent SDK can split request vs. record without touching callers.
 */
export const recordConsent = requestConsent;

/**
 * Returns the current stored status for a single purpose for the logged-in user:
 * "granted" | "withdrawn" | "pending" | "missing".
 * Reads from GET /api/consents (the ConsentRecord store).
 */
export const getConsentStatus = async (purpose) => {
    try {
        const res = await listConsents();
        const list = res.consents || res || [];
        const record = list.find((c) => c.purpose === purpose);
        return record ? record.status : "missing";
    } catch {
        return "missing";
    }
};

/**
 * Convenience boolean check: is consent currently granted for this purpose?
 */
export const checkConsent = async (purpose) => {
    return (await getConsentStatus(purpose)) === "granted";
};

/**
 * Withdraws consent for a purpose and confirms it against the backend.
 */
export const withdrawConsent = async ({ purpose, appId = APP_ID, personalData, dataCategory }) => {
    const detail = { purpose, appId, personalData, dataCategory };

    try {
        const result = await withdrawConsentApi({ purpose });
        dispatch("consent:withdrawn", { ...detail, consent: result.consent });
        return result;
    } catch (error) {
        dispatch("consent:rejected", { ...detail, message: error.message });
        throw error;
    }
};

/**
 * Convenience wrapper: requests consent for `purpose`, then — only if it was
 * granted — runs `action`. Use this to wrap a form's submit handler so the
 * ConsentRecord always exists before the protected feature API is called.
 */
export const submitWithConsent = async (consentInput, action) => {
    await requestConsent(consentInput);
    return action();
};
