const AadhaarVerification = require("../models/AadhaarVerification");
const Kyc = require("../models/Kyc");
const { maskAadhaar } = require("../utils/mask");

const PURPOSE = "kyc_aadhaar_verification";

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
            err: error,
        });
    }
};

module.exports = { submitAadhaar };
