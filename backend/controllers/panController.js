const PanVerification = require("../models/PanVerification");
const Kyc = require("../models/Kyc");
const { maskPan } = require("../utils/mask");

const PURPOSE = "kyc_pan_verification";
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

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
        console.log("========== PAN API HIT ==========");
        console.log("REQ.USER ID:", req.userId);
        console.log("REQ.BODY:", {
            panNumber: req.body.panNumber,
            fullName: req.body.fullName,
        });

        const { panNumber, fullName } = req.body;

        if (!panNumber || !fullName) {
            return res.status(400).json({
                success: false,
                message: "panNumber and fullName are required",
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
