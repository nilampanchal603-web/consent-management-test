const crypto = require("crypto");

const AadhaarVerification = require("../models/AadhaarVerification");
const Kyc = require("../models/Kyc");
const ConsentRecord = require("../models/ConsentRecord");
const { maskAadhaar } = require("../utils/mask");
const { ORGANIZATION_ID, APPLICATION_ID } = require("../config/consentConfig");

const PURPOSE = "kyc_aadhaar_verification";

// Fixed consent metadata for the Aadhaar verification form.
const CONSENT_META = {
    source: "kyc_aadhaar_form",
    sourceUrl: "/kyc/aadhaar",
    noticeVersion: "v1",
    dataCategories: ["Identity Data", "Government ID Data"],
};

/**
 * POST /api/kyc/aadhaar
 * Fields: aadhaarNumber, fullName, consentAccepted
 *
 * Auth  : requireAuth (req.userId)
 * Consent: requireConsent("kyc_aadhaar_verification") middleware + consentAccepted flag
 * SECURITY: raw aadhaarNumber is never logged or returned; only masked value leaves.
 */
const submitAadhaar = async (req, res) => {
    try {
        const { aadhaarNumber, fullName, consentAccepted } = req.body;

        if (!aadhaarNumber || !fullName || consentAccepted === undefined) {
            return res.status(400).json({
                success: false,
                message: "aadhaarNumber, fullName and consentAccepted are required",
            });
        }

        if (consentAccepted !== true) {
            return res.status(403).json({
                success: false,
                message: "Aadhaar verification consent is required",
                purpose: PURPOSE,
            });
        }

        const digits = String(aadhaarNumber).replace(/\s/g, "");
        if (!/^\d{12}$/.test(digits)) {
            return res.status(400).json({
                success: false,
                message: "aadhaarNumber must be a 12-digit number",
            });
        }

        // Consent accepted -> record it before any Aadhaar data is stored.
        // Idempotent: reuse an existing granted record instead of duplicating.
        const existingConsent = await ConsentRecord.findOne({
            userId: req.userId,
            purpose: PURPOSE,
        }).sort({ consentDate: -1 });

        if (!existingConsent || existingConsent.status !== "granted") {
            await ConsentRecord.create({
                consentId: crypto.randomUUID(),
                userId: req.userId,
                subjectEmail: req.user?.email?.toLowerCase() || null,
                purpose: PURPOSE,
                status: "granted",
                consentDate: new Date(),
                noticeVersion: CONSENT_META.noticeVersion,
                source: CONSENT_META.source,
                application: APPLICATION_ID,
                organizationId: ORGANIZATION_ID,
                applicationId: APPLICATION_ID,
                sourceUrl: CONSENT_META.sourceUrl,
                dataCategories: CONSENT_META.dataCategories,
            });
        }

        const record = await AadhaarVerification.create({
            userId: req.userId,
            aadhaarNumber: digits,
            fullName,
            consentAccepted: true,
            status: "pending",
        });

        // Keep the KYC status page in sync
        await Kyc.findOneAndUpdate(
            { userId: req.userId },
            { $set: { aadhaarNumber: digits, aadhaarStatus: "pending" }, $setOnInsert: { userId: req.userId } },
            { upsert: true, setDefaultsOnInsert: true }
        );

        return res.status(201).json({
            success: true,
            message: "Aadhaar submitted for verification",
            aadhaar: {
                status: record.status,
                maskedNumber: maskAadhaar(digits),
            },
        });
   } catch (error) {
       return res.status(500).json({
        success: false,
        message: "Failed to submit Aadhaar verification",
        error: error.message
    });
}
};

module.exports = { submitAadhaar };
