/**
 * Masking helpers for sensitive KYC values.
 * These are the ONLY representations that may leave the API layer.
 */

// "123456789999" -> "XXXX XXXX 9999"
const maskAadhaar = (raw) => {
    if (!raw) return null;
    const digits = String(raw).replace(/\D/g, "");
    if (digits.length < 4) return "XXXX XXXX XXXX";
    return `XXXX XXXX ${digits.slice(-4)}`;
};

// "ABCDE1234X" -> "ABCXX1234X"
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

module.exports = { maskAadhaar, maskPan, maskAccount };
