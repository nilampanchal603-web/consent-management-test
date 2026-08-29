const Kyc = require("../models/Kyc");

/**
 * GET /api/kyc/status
 *
 * Returns the verification status of Aadhaar, PAN and Bank for the logged-in
 * user (identified by requireAuth -> req.userId).
 *
 * SECURITY: raw Aadhaar / PAN / account numbers are never returned or logged.
 * Only masked representations leave this layer.
 */

const normalizeStatus = (value) => {
    const allowed = ["pending", "verified", "rejected", "not_submitted"];
    if (!value) return "not_submitted";
    const v = String(value).toLowerCase();
    return allowed.includes(v) ? v : "not_submitted";
};

// "123456781234" -> "XXXX XXXX 1234"
const maskAadhaar = (raw) => {
    if (!raw) return null;
    const digits = String(raw).replace(/\D/g, "");
    if (digits.length < 4) return "XXXX XXXX XXXX";
    return `XXXX XXXX ${digits.slice(-4)}`;
};

// "ABCDE1234F" -> "ABCXX1234X"
const maskPan = (raw) => {
    if (!raw) return null;
    const pan = String(raw).toUpperCase().trim();
    if (pan.length !== 10) return "XXXXX9999X";
    return `${pan.slice(0, 3)}XX${pan.slice(5, 9)}X`;
};

// "123456789012" -> "XXXXXXXX9012"
const maskAccount = (raw) => {
    if (!raw) return null;
    const acc = String(raw).replace(/\s/g, "");
    if (acc.length <= 4) return "X".repeat(Math.max(acc.length, 4));
    return "X".repeat(acc.length - 4) + acc.slice(-4);
};

const getKycStatus = async (req, res) => {
    try {
        const record = await Kyc.findOne({ userId: req.userId });

        return res.status(200).json({
            success: true,
            kyc: {
                aadhaar: {
                    status: normalizeStatus(record && record.aadhaarStatus),
                    maskedNumber: maskAadhaar(record && record.aadhaarNumber),
                },
                pan: {
                    status: normalizeStatus(record && record.panStatus),
                    maskedNumber: maskPan(record && record.panNumber),
                },
                bank: {
                    status: normalizeStatus(record && record.bankStatus),
                    maskedAccountNumber: maskAccount(record && record.accountNumber),
                },
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch KYC status",
            err: error,
        });
    }
};

module.exports = { getKycStatus };
