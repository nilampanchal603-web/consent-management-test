const ConsentRecord = require("../models/ConsentRecord");
const { createConsentRecord } = require("../utils/consent");
const { ORGANIZATION_ID, APPLICATION_ID } = require("../config/consentConfig");

/**
 * Consent Settings backend (List / Grant / Withdraw).
 *
 * This does NOT replace requireConsent — every feature route still gates
 * itself with requireConsent("<purpose>") exactly as before. These endpoints
 * only give the logged-in user a way to see and manage their own
 * ConsentRecord rows (the same collection every other feature already
 * reads/writes), so the Consent Settings screen has something real to call.
 *
 * Auth: requireAuth (req.userId) on every route.
 */

const APPLICATION_NAME = "Web App";
const DEFAULT_NOTICE_VERSION = "v1.0";

/**
 * PRD sourceUrl mapping for purposes granted through this generic endpoint.
 * Any grant coming from the Register Wizard (source: "Register Wizard — Step N",
 * e.g. account_creation at Step 1, profile_management at Step 2, the marketing
 * purposes at Step 3) is recorded against "/register/complete". Outside the
 * wizard, profile_management defaults to the standalone Profile page. The
 * marketing purposes are only ever granted from the wizard today, so they map
 * to "/register/complete" regardless.
 */
const PURPOSE_SOURCE_URL = {
    profile_management: "/profile",
    marketing_email: "/register/complete",
    marketing_sms: "/register/complete",
    marketing_whatsapp: "/register/complete",
    customer_support: "/support-ticket",
    service_feedback: "/feedback",
    bank_account_processing: "/bank-details",
};

const resolveSourceUrl = (purpose, source) => {
    if (typeof source === "string" && source.includes("Register Wizard")) {
        return "/register/complete";
    }
    return PURPOSE_SOURCE_URL[purpose] || null;
};

/**
 * Matches requireConsent's own lookup (backend/middleware/consentMiddleware.js):
 * a ConsentRecord can be linked by userId (authenticated flows) OR by
 * subjectEmail (public forms — Contact Us, Newsletter, Demo Request — which
 * only link userId if a matching User account already existed at submission
 * time). Without this OR, a record created before signup, or from a public
 * form, never shows up on the Consent Settings screen even though the gate
 * middleware already treats it as the user's granted consent.
 */
const subjectFilter = (req) => {
    const or = [{ userId: req.userId }];
    if (req.user?.email) {
        or.push({ subjectEmail: req.user.email.toLowerCase() });
    }
    return { $or: or };
};

/**
 * GET /api/consents
 * Returns the latest ConsentRecord per purpose for the logged-in user.
 */
const listConsents = async (req, res) => {
    try {
        const records = await ConsentRecord.find(subjectFilter(req)).sort({
            consentDate: -1,
        });

        // Collapse to the latest record per purpose (a purpose can have a
        // grant -> withdraw -> grant history; the settings screen only needs
        // the current state).
        const latestByPurpose = new Map();
        for (const record of records) {
            if (!latestByPurpose.has(record.purpose)) {
                latestByPurpose.set(record.purpose, record);
            }
        }

        const consents = Array.from(latestByPurpose.values()).map((r) => ({
            purpose: r.purpose,
            status: r.status,
            consentDate: r.consentDate,
            withdrawalDate: r.withdrawalDate,
            noticeVersion: r.noticeVersion,
            source: r.source,
            application: r.application,
            dataCategories: r.dataCategories,
        }));

        return res.status(200).json({ success: true, consents });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch consents",
            err: error,
        });
    }
};

/**
 * GET /api/consents/:purposeId
 * Returns the latest ConsentRecord for one purpose for the logged-in user.
 */
const getConsentByPurpose = async (req, res) => {
    try {
        const { purposeId } = req.params;

        const record = await ConsentRecord.findOne({
            ...subjectFilter(req),
            purpose: purposeId,
        }).sort({ consentDate: -1 });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "No consent record found for this purpose",
            });
        }

        return res.status(200).json({
            success: true,
            consent: {
                purpose: record.purpose,
                status: record.status,
                consentDate: record.consentDate,
                withdrawalDate: record.withdrawalDate,
                noticeVersion: record.noticeVersion,
                source: record.source,
                application: record.application,
                dataCategories: record.dataCategories,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch consent",
            err: error,
        });
    }
};

/**
 * POST /api/consents/grant                (purpose in body)
 * POST /api/consents/:purposeId/grant     (purpose in URL)
 * Body: { source?, noticeVersion?, dataCategories? }
 * Idempotent: if a granted record already exists for this purpose, it is
 * returned as-is instead of creating a duplicate.
 */
const grantConsent = async (req, res) => {
    try {
        const purpose = req.params.purposeId || req.body.purpose;
        const { source, noticeVersion, dataCategories } = req.body;

        if (!purpose || typeof purpose !== "string") {
            return res.status(400).json({
                success: false,
                message: "purpose is required",
            });
        }

        const existing = await ConsentRecord.findOne({
            userId: req.userId,
            purpose,
        }).sort({ consentDate: -1 });

        if (existing && existing.status === "granted") {
            return res.status(200).json({
                success: true,
                message: "Consent already granted",
                consent: existing,
            });
        }

        const record = await createConsentRecord({
            userId: req.userId,
            // subjectEmail resolved from userId inside createConsentRecord
            purpose,
            status: "granted",
            withdrawalDate: null,
            noticeVersion: noticeVersion || DEFAULT_NOTICE_VERSION,
            source: source || "consent_settings",
            application: APPLICATION_NAME,
            organizationId: ORGANIZATION_ID,
            applicationId: APPLICATION_ID,
            sourceUrl: resolveSourceUrl(purpose, source),
            dataCategories: Array.isArray(dataCategories) ? dataCategories : [],
        });

        return res.status(201).json({
            success: true,
            message: "Consent granted",
            consent: record,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to grant consent",
            err: error,
        });
    }
};

/**
 * POST /api/consents/withdraw               (purpose in body)
 * POST /api/consents/:purposeId/withdraw    (purpose in URL)
 * Marks the latest granted record for this purpose as withdrawn.
 */
const withdrawConsent = async (req, res) => {
    try {
        const purpose = req.params.purposeId || req.body.purpose;

        if (!purpose || typeof purpose !== "string") {
            return res.status(400).json({
                success: false,
                message: "purpose is required",
            });
        }

        const record = await ConsentRecord.findOne({
            userId: req.userId,
            purpose,
        }).sort({ consentDate: -1 });

        if (!record || record.status !== "granted") {
            return res.status(404).json({
                success: false,
                message: "No active consent found for this purpose",
            });
        }

        record.status = "withdrawn";
        record.withdrawalDate = new Date();
        await record.save();

        return res.status(200).json({
            success: true,
            message: "Consent withdrawn",
            consent: record,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to withdraw consent",
            err: error,
        });
    }
};

module.exports = {
    listConsents,
    getConsentByPurpose,
    grantConsent,
    withdrawConsent,
};
