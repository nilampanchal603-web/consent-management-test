const crypto = require("crypto");

const ConsentRecord = require("../models/ConsentRecord");
const User = require("../models/User");

const cleanEmail = (value) =>
    typeof value === "string" && value.trim() ? value.trim().toLowerCase() : null;

/**
 * Resolves the subject email for a ConsentRecord.
 *
 *  1. If a `userId` is given, that User's `email` is authoritative
 *     (authenticated flows — account_creation, employment_information,
 *     customer_support, the marketing_* purposes, ...).
 *  2. If the User lookup yields nothing usable, fall back to an explicit
 *     `subjectEmail` passed by the caller (public forms that identify the
 *     subject by email only).
 *  3. A valid email is never overwritten with null.
 *
 * @returns {Promise<string|null>} lowercased email, or null if none is known.
 */
const resolveSubjectEmail = async ({ userId, subjectEmail } = {}) => {
    const explicit = cleanEmail(subjectEmail);

    if (userId) {
        try {
            const user = await User.findById(userId).select("email").lean();
            const fromUser = cleanEmail(user && user.email);
            // User.email wins; if it is somehow missing, keep the explicit one.
            return fromUser || explicit || null;
        } catch {
            return explicit || null;
        }
    }

    return explicit || null;
};

/**
 * Central ConsentRecord creator. Every consent-granting flow should go through
 * this so `subjectEmail` is resolved consistently (from `userId`, else from an
 * explicit `subjectEmail`) instead of each route duplicating the logic.
 *
 * `consentId` / `consentDate` get sensible defaults; every other field
 * (purpose, status, organizationId, applicationId, sourceUrl, ...) is passed
 * straight through unchanged.
 */
const createConsentRecord = async (payload = {}) => {
    const subjectEmail = await resolveSubjectEmail(payload);

    return ConsentRecord.create({
        consentId: payload.consentId || crypto.randomUUID(),
        consentDate: payload.consentDate || new Date(),
        ...payload,
        subjectEmail,
    });
};

module.exports = { createConsentRecord, resolveSubjectEmail };
