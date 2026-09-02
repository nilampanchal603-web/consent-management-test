const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const SESSION_KEY = "consent_app_user";

// ---------------------------------------------------------------------------
// Session (localStorage-backed — this backend has no JWT layer; every
// authenticated request is identified by the x-user-id header, so the
// client only needs to remember the logged-in user's id/name/email).
// ---------------------------------------------------------------------------

export const getSession = () => {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const setSession = (user) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
};

export const clearSession = () => {
    localStorage.removeItem(SESSION_KEY);
};

// ---------------------------------------------------------------------------
// Low-level request helper
// ---------------------------------------------------------------------------

/**
 * @param {string} path - e.g. "/api/employment"
 * @param {object} options
 * @param {string} [options.method]
 * @param {object|FormData} [options.body]
 * @param {boolean} [options.auth] - attach x-user-id header (default true)
 */
export const apiFetch = async (path, options = {}) => {
    const { method = "GET", body, auth = true } = options;

    const headers = {};
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    if (body && !isFormData) {
        headers["Content-Type"] = "application/json";
    }

    if (auth) {
        const session = getSession();
        if (session?.id) {
            headers["x-user-id"] = session.id;
        }
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    });

    let data = null;
    try {
        data = await res.json();
    } catch {
        // no JSON body (e.g. a 204) — leave data as null
    }

    if (!res.ok) {
        const error = new Error(data?.message || `Request failed (${res.status})`);
        error.status = res.status;
        error.body = data;
        throw error;
    }

    return data;
};

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const signup = (payload) =>
    apiFetch("/signup", { method: "POST", body: payload, auth: false });

export const login = (payload) =>
    apiFetch("/login", { method: "POST", body: payload, auth: false });

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export const getProfile = () => apiFetch("/api/profile");
export const updateProfile = (payload) =>
    apiFetch("/api/profile", { method: "PUT", body: payload });

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------

export const createContact = (payload) =>
    apiFetch("/api/contact", { method: "POST", body: payload });

// ---------------------------------------------------------------------------
// Employment
// ---------------------------------------------------------------------------

export const getEmployment = () => apiFetch("/api/employment");
export const createEmployment = (payload) =>
    apiFetch("/api/employment", { method: "POST", body: payload });
export const updateEmployment = (payload) =>
    apiFetch("/api/employment", { method: "PUT", body: payload });

// ---------------------------------------------------------------------------
// Bank details
// ---------------------------------------------------------------------------

export const getBankDetails = () => apiFetch("/api/bank-details");
export const createBankDetails = (payload) =>
    apiFetch("/api/bank-details", { method: "POST", body: payload });
export const updateBankDetails = (payload) =>
    apiFetch("/api/bank-details", { method: "PUT", body: payload });
export const deleteBankDetails = () =>
    apiFetch("/api/bank-details", { method: "DELETE" });

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

export const listDocuments = () => apiFetch("/api/documents");
export const uploadDocument = (formData) =>
    apiFetch("/api/documents/upload", { method: "POST", body: formData });
export const deleteDocument = (id) =>
    apiFetch(`/api/documents/${id}`, { method: "DELETE" });

// ---------------------------------------------------------------------------
// Marketing preferences
// ---------------------------------------------------------------------------

export const getMarketingPreferences = () => apiFetch("/api/preferences/marketing");
export const updateMarketingPreferences = (payload) =>
    apiFetch("/api/preferences/marketing", { method: "PUT", body: payload });

// ---------------------------------------------------------------------------
// Consents (list / grant / withdraw)
// ---------------------------------------------------------------------------

export const listConsents = () => apiFetch("/api/consents");
export const grantConsentApi = (payload) =>
    apiFetch("/api/consents/grant", { method: "POST", body: payload });
export const withdrawConsentApi = (payload) =>
    apiFetch("/api/consents/withdraw", { method: "POST", body: payload });

// Support ticket
export const createSupportTicket = (payload) =>
    apiFetch("/api/support/ticket", { method: "POST", body: payload });

// Privacy settings — data request / account deletion (PRD Section 22)
export const requestMyData = () =>
    apiFetch("/api/privacy/data-request", { method: "POST", body: {} });
export const requestAccountDeletion = () =>
    apiFetch("/api/privacy/delete-account", { method: "POST", body: {} });

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------

export const submitFeedback = (payload) =>
    apiFetch("/api/feedback", {
        method: "POST",
        body: payload,
    });

// RESTful purpose-scoped consent endpoints (Consent Settings page).
export const getConsent = (purposeId) =>
    apiFetch(`/api/consents/${purposeId}`);
export const grantConsentByPurpose = (purposeId, payload = {}) =>
    apiFetch(`/api/consents/${purposeId}/grant`, { method: "POST", body: payload });
export const withdrawConsentByPurpose = (purposeId) =>
    apiFetch(`/api/consents/${purposeId}/withdraw`, { method: "POST", body: {} });

// ---------------------------------------------------------------------------
// KYC - PAN
// ---------------------------------------------------------------------------

export const submitPan = (payload) =>
    apiFetch("/api/kyc/pan", {
        method: "POST",
        body: payload,
    });

// ---------------------------------------------------------------------------
// Newsletter
// ---------------------------------------------------------------------------

export const subscribeNewsletter = (payload) =>
    apiFetch("/api/newsletter/subscribe", { method: "POST", body: payload, auth: false });
export const unsubscribeNewsletter = (payload) =>
    apiFetch("/api/newsletter/unsubscribe", { method: "POST", body: payload, auth: false });

export { API_BASE_URL };
