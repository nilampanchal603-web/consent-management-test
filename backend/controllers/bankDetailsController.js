const BankDetails = require("../models/BankDetails");
const Kyc = require("../models/Kyc");
const { maskAccount } = require("../utils/mask");

const PURPOSE = "bank_account_processing";
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/**
 * POST /api/bank-details
 * Fields: accountHolderName, bankName, accountNumber, ifscCode, accountType
 *
 * Auth  : requireAuth (req.userId)
 * Consent: requireConsent("bank_account_processing") middleware
 * SECURITY: raw accountNumber is never logged or returned; only masked value leaves.
 */
const submitBankDetails = async (req, res) => {
    try {
        const { accountHolderName, bankName, accountNumber, ifscCode, accountType } =
            req.body;

        if (
            !accountHolderName ||
            !bankName ||
            !accountNumber ||
            !ifscCode ||
            !accountType
        ) {
            return res.status(400).json({
                success: false,
                message: "All bank detail fields are required",
            });
        }

        const account = String(accountNumber).replace(/\s/g, "");
        if (!/^\d{9,18}$/.test(account)) {
            return res.status(400).json({
                success: false,
                message: "accountNumber must be 9-18 digits",
            });
        }

        const ifsc = String(ifscCode).toUpperCase().trim();
        if (!IFSC_REGEX.test(ifsc)) {
            return res.status(400).json({
                success: false,
                message: "ifscCode must match format ABCD0123456",
            });
        }

        const record = await BankDetails.create({
            userId: req.userId,
            accountHolderName,
            bankName,
            accountNumber: account,
            ifscCode: ifsc,
            accountType,
            status: "pending",
        });

        await Kyc.findOneAndUpdate(
            { userId: req.userId },
            { $set: { accountNumber: account, bankStatus: "pending" }, $setOnInsert: { userId: req.userId } },
            { upsert: true, setDefaultsOnInsert: true }
        );

        return res.status(201).json({
            success: true,
            message: "Bank details submitted for verification",
            bank: {
                status: record.status,
                maskedAccountNumber: maskAccount(account),
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to submit bank details",
            err: error,
        });
    }
};

module.exports = { submitBankDetails };
