const BankDetails = require("../models/BankDetails");
const Kyc = require("../models/Kyc");
const { maskAccount } = require("../utils/mask");

const PURPOSE = "bank_account_processing";
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

const toSafeBank = (record) => ({
    id: record._id,
    accountHolderName: record.accountHolderName,
    bankName: record.bankName,
    maskedAccountNumber: maskAccount(record.accountNumber),
    ifscCode: record.ifscCode,
    accountType: record.accountType,
    status: record.status,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
});

const validateBankPayload = (body) => {
    const { accountHolderName, bankName, accountNumber, ifscCode, accountType } = body;

    if (!accountHolderName || !bankName || !accountNumber || !ifscCode || !accountType) {
        return { error: "All bank detail fields are required" };
    }

    const account = String(accountNumber).replace(/\s/g, "");
    if (!/^\d{9,18}$/.test(account)) {
        return { error: "accountNumber must be 9-18 digits" };
    }

    const ifsc = String(ifscCode).toUpperCase().trim();
    if (!IFSC_REGEX.test(ifsc)) {
        return { error: "ifscCode must match format ABCD0123456" };
    }

    return {
        data: {
            accountHolderName: String(accountHolderName).trim(),
            bankName: String(bankName).trim(),
            accountNumber: account,
            ifscCode: ifsc,
            accountType: String(accountType).trim(),
        },
    };
};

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
        const { error, data } = validateBankPayload(req.body || {});
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const record = await BankDetails.create({
            userId: req.userId,
            ...data,
            status: "pending",
        });

        await Kyc.findOneAndUpdate(
            { userId: req.userId },
            { $set: { accountNumber: data.accountNumber, bankStatus: "pending" }, $setOnInsert: { userId: req.userId } },
            { upsert: true, setDefaultsOnInsert: true }
        );

        return res.status(201).json({
            success: true,
            message: "Bank details submitted for verification",
            bank: { status: record.status, maskedAccountNumber: maskAccount(data.accountNumber) },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to submit bank details",
            err: error,
        });
    }
};

/**
 * GET /api/bank-details
 * Returns the logged-in user's most recent bank details record (masked).
 *
 * Auth: requireAuth (req.userId)
 */
const getBankDetails = async (req, res) => {
    try {
        const record = await BankDetails.findOne({ userId: req.userId }).sort({
            createdAt: -1,
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Bank details not found",
            });
        }

        return res.status(200).json({ success: true, bank: toSafeBank(record) });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bank details",
            err: error,
        });
    }
};

/**
 * PUT /api/bank-details
 * Updates the logged-in user's most recent bank details record and resets
 * it to "pending" re-verification, since the underlying details changed.
 *
 * Auth   : requireAuth (req.userId)
 * Consent: requireConsent("bank_account_processing") middleware
 */
const updateBankDetails = async (req, res) => {
    try {
        const { error, data } = validateBankPayload(req.body || {});
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const record = await BankDetails.findOne({ userId: req.userId }).sort({
            createdAt: -1,
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Bank details not found",
            });
        }

        Object.assign(record, data, { status: "pending" });
        await record.save();

        await Kyc.findOneAndUpdate(
            { userId: req.userId },
            { $set: { accountNumber: data.accountNumber, bankStatus: "pending" } }
        );

        return res.status(200).json({
            success: true,
            message: "Bank details updated successfully",
            bank: toSafeBank(record),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update bank details",
            err: error,
        });
    }
};

/**
 * DELETE /api/bank-details
 * Deletes the logged-in user's most recent bank details record.
 *
 * Auth: requireAuth (req.userId)
 */
const deleteBankDetails = async (req, res) => {
    try {
        const record = await BankDetails.findOneAndDelete(
            { userId: req.userId },
            { sort: { createdAt: -1 } }
        );

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Bank details not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Bank details deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete bank details",
            err: error,
        });
    }
};

module.exports = {
    submitBankDetails,
    getBankDetails,
    updateBankDetails,
    deleteBankDetails,
};
