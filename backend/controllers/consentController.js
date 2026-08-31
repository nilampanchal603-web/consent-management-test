const crypto = require("crypto");
const ConsentRecord = require("../models/ConsentRecord");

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
 * GET /api/consents
 * Returns the latest ConsentRecord per purpose for the logged-in user.
 */
const listConsents = async (req, res) => {
    try {
        const records = await ConsentRecord.find({ userId: req.userId }).sort({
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
 * POST /api/consents/grant
 * Body: { purpose, source, noticeVersion?, dataCategories? }
 * Idempotent: if a granted record already exists for this purpose, it is
 * returned as-is instead of creating a duplicate.
 */
const grantConsent = async (req, res) => {
    try {
        const { purpose, source, noticeVersion, dataCategories } = req.body;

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

        const record = await ConsentRecord.create({
            consentId: crypto.randomUUID(),
            userId: req.userId,
            purpose,
            status: "granted",
            consentDate: new Date(),
            withdrawalDate: null,
            noticeVersion: noticeVersion || DEFAULT_NOTICE_VERSION,
            source: source || "consent_settings",
            application: APPLICATION_NAME,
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
 * POST /api/consents/withdraw
 * Body: { purpose }
 * Marks the latest granted record for this purpose as withdrawn.
 */
const withdrawConsent = async (req, res) => {
    try {
        const { purpose } = req.body;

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

module.exports = { listConsents, grantConsent, withdrawConsent };
