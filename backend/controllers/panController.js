const crypto = require("crypto");

const PanVerification = require("../models/PanVerification");
const Kyc = require("../models/Kyc");
const ConsentRecord = require("../models/ConsentRecord");
const { maskPan } = require("../utils/mask");
const { ORGANIZATION_ID, APPLICATION_ID } = require("../config/consentConfig");

const PURPOSE = "kyc_pan_verification";
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

// Fixed consent metadata for the PAN verification form.
const CONSENT_META = {
    source: "kyc_pan_form",
    sourceUrl: "/kyc/pan",
    noticeVersion: "v1",
    dataCategories: ["Identity Data", "Government ID Data"],
};

/**
 * POST /api/kyc/pan
 * Fields: panNumber, fullName
 *
 * Auth  : requireAuth (req.userId)
 * Consent: requireConsent("kyc_pan_verification") middleware
 * SECURITY: raw panNumber is never logged or returned; only masked value leaves.
 */
const submitPan = async (req, res) => {
    try {
        const { panNumber, fullName, consentAccepted } = req.body;

        if (!panNumber || !fullName) {
            return res.status(400).json({
                success: false,
                message: "panNumber and fullName are required",
            });
        }

        if (consentAccepted !== true) {
            return res.status(403).json({
                success: false,
                message: "PAN verification consent is required",
                purpose: PURPOSE,
            });
        }

        const pan = String(panNumber).toUpperCase().trim();

        if (!PAN_REGEX.test(pan)) {
            return res.status(400).json({
                success: false,
                message: "panNumber must match format ABCDE1234F",
            });
        }

        console.log("PAN VALID");

        // Consent accepted -> record it before any PAN data is stored.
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

        const record = await PanVerification.create({
            userId: req.userId,
            panNumber: pan,
            fullName,
            consentAccepted: true,
            status: "pending",
        });

        console.log("PAN SAVED:", record._id);

        await Kyc.findOneAndUpdate(
            { userId: req.userId },
            {
                $set: {
                    panNumber: pan,
                    panStatus: "pending",
                },
                $setOnInsert: {
                    userId: req.userId,
                },
            },
            {
                upsert: true,
                setDefaultsOnInsert: true,
            }
        );

        console.log("KYC UPDATED");

        return res.status(201).json({
            success: true,
            message: "PAN submitted for verification",
            pan: {
                status: record.status,
                maskedNumber: maskPan(pan),
            },
        });

    } catch (error) {

        console.error("PAN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit PAN verification",
        });
    }
};

module.exports = { submitPan };
