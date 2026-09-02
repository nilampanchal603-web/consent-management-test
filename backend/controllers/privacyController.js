const PrivacySettings = require("../models/PrivacySettings");

const User = require("../models/User");
const Profile = require("../models/Profile");
const Kyc = require("../models/Kyc");
const PanVerification = require("../models/PanVerification");
const AadhaarVerification = require("../models/AadhaarVerification");
const BankDetails = require("../models/BankDetails");
const Employment = require("../models/Employment");
const Document = require("../models/Document");
const MarketingPreferences = require("../models/MarketingPreferences");
const SupportTicket = require("../models/SupportTicket");
const Feedback = require("../models/Feedback");
const ConsentRecord = require("../models/ConsentRecord");

/**
 * Privacy Settings backend (PRD Section 22).
 *
 * These endpoints only cover the two data-subject actions that are not
 * already handled elsewhere:
 *   - Request Data     -> POST /api/privacy/data-request
 *   - Delete Account   -> POST /api/privacy/delete-account
 *
 * Privacy Notice, Consent Settings, Data Collection Categories and Withdraw
 * Consent are already served by the existing /api/consents endpoints and the
 * Consent Settings page — this controller does not touch them.
 *
 * Auth: requireAuth (req.userId) on every route.
 */

// Ensure a PrivacySettings doc exists for the user, then return it.
const ensureSettings = async (userId) => {
    let settings = await PrivacySettings.findOne({ userId });
    if (!settings) {
        settings = await PrivacySettings.create({ userId });
    }
    return settings;
};

/**
 * POST /api/privacy/data-request
 * Records a data-access request and returns a copy of every record the
 * logged-in user owns (a lightweight DSAR export).
 */
const requestData = async (req, res) => {
    try {
        const userId = req.userId;

        const settings = await ensureSettings(userId);
        settings.dataRequest.requested = true;
        settings.dataRequest.requestedAt = new Date();
        await settings.save();

        const [
            user,
            profile,
            kyc,
            pan,
            aadhaar,
            bankDetails,
            employment,
            documents,
            marketingPreferences,
            supportTickets,
            feedback,
            consents,
        ] = await Promise.all([
            User.findById(userId).select("-password").lean(),
            Profile.findOne({ userId }).lean(),
            Kyc.findOne({ userId }).lean(),
            PanVerification.find({ userId }).lean(),
            AadhaarVerification.find({ userId }).lean(),
            BankDetails.findOne({ userId }).lean(),
            Employment.findOne({ userId }).lean(),
            Document.find({ userId }).lean(),
            MarketingPreferences.findOne({ userId }).lean(),
            SupportTicket.find({ userId }).lean(),
            Feedback.find({ userId }).lean(),
            ConsentRecord.find({ userId }).lean(),
        ]);

        return res.status(200).json({
            success: true,
            message: "Data request recorded. A copy of your data is included below.",
            requestedAt: settings.dataRequest.requestedAt,
            data: {
                account: user,
                profile,
                kyc,
                panVerifications: pan,
                aadhaarVerifications: aadhaar,
                bankDetails,
                employment,
                documents,
                marketingPreferences,
                supportTickets,
                feedback,
                consentRecords: consents,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to process data request",
            err: error,
        });
    }
};

/**
 * POST /api/privacy/delete-account
 * Records an account-deletion request. Actual erasure is handled by an
 * operator/offline process; consistent with the PrivacySettings schema which
 * models this as a request (accountDeletion.requested / requestedAt).
 */
const requestAccountDeletion = async (req, res) => {
    try {
        const settings = await ensureSettings(req.userId);

        if (settings.accountDeletion.requested) {
            return res.status(200).json({
                success: true,
                message: "Account deletion has already been requested.",
                requestedAt: settings.accountDeletion.requestedAt,
            });
        }

        settings.accountDeletion.requested = true;
        settings.accountDeletion.requestedAt = new Date();
        await settings.save();

        return res.status(200).json({
            success: true,
            message:
                "Account deletion requested. Your account and personal data will be removed.",
            requestedAt: settings.accountDeletion.requestedAt,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to request account deletion",
            err: error,
        });
    }
};

module.exports = { requestData, requestAccountDeletion };
