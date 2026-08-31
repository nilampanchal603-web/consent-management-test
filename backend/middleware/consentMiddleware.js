const ConsentRecord = require("../models/ConsentRecord");
const User = require("../models/User");

/**
 * Reusable Express middleware factory that enforces consent for a given purpose
 * before allowing the request to continue.
 *
 * Two consent sources are supported so the same middleware works for both
 * authenticated flows and public forms:
 *
 *   1. Explicit consent flag in the request body (`consent: true|false`).
 *      Used by public forms such as Contact Us, where the subject is identified
 *      by the `email` in the payload and there is no user account / JWT.
 *
 *   2. Stored ConsentRecord lookup for a registered user + purpose.
 *      Used by authenticated flows (e.g. account_creation) where a
 *      ConsentRecord with status "granted" must already exist.
 *
 * Usage:
 *   router.post("/contact", requireConsent("contact_enquiry"), contactController);
 *
 * @param {string} purposeId - the consent purpose being enforced
 */
const requireConsent = (purposeId, options = {}) => {
    // "contact_enquiry" -> "contact enquiry" for human-readable messages
    const purposeLabel = purposeId.replace(/_/g, " ");
    const failureMessage =
        options.failureMessage || `Consent required for ${purposeLabel}`;

    return async (req, res, next) => {
        try {
            // 1. Read the subject identifier from the request.
            const subjectId =
                req.body?.userId ||
                req.body?.subjectId ||
                req.headers["x-user-id"] ||
                req.query?.userId;

            const subjectEmail = req.body?.email || req.headers["x-user-email"];

            // 2. Explicit consent flag (public forms like Contact Us).
            if (typeof req.body?.consent === "boolean") {
                if (req.body.consent !== true) {
                    return res.status(403).json({
                        success: false,
                        message: failureMessage,
                        purpose: purposeId,
                    });
                }

                // Attach a minimal consent context (no sensitive data).
                req.consentContext = {
                    purpose: purposeId,
                    subject: subjectEmail || null,
                    status: "granted",
                };
                return next();
            }

            // 3. Stored ConsentRecord lookup for a registered subject.
            let user = null;
            if (subjectId) {
                user = await User.findById(subjectId);
            } else if (subjectEmail) {
                user = await User.findOne({ email: subjectEmail });
            }

            if (!user) {
                return res.status(403).json({
                    success: false,
                    message: failureMessage,
                    purpose: purposeId,
                });
            }

            // Match a consent record by the user's ObjectId OR by their email.
            // The email fallback covers records created by public forms (which
            // store `subjectEmail` and a null `userId`).
            const orConditions = [{ userId: user._id }];
            if (user.email) {
                orConditions.push({ subjectEmail: user.email.toLowerCase() });
            }

            const consent = await ConsentRecord.findOne({
                purpose: purposeId,
                $or: orConditions,
            }).sort({ consentDate: -1 });

            if (consent && consent.status === "granted") {
                req.consentRecord = consent;
                return next();
            }

            return res.status(403).json({
                success: false,
                message: failureMessage,
                purpose: purposeId,
                status: consent ? consent.status : "missing",
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Error while validating consent",
                err: error,
            });
        }
    };
};

/**
 * Standalone consent lookup, reusing the same stored-ConsentRecord logic as
 * requireConsent (step 3 above), for callers that need to check consent for
 * more than one purpose within a single request (e.g. multi-channel
 * marketing preferences) instead of gating a whole route on one purpose.
 */
const getConsentStatus = async (subjectId, purposeId) => {
    const user = subjectId ? await User.findById(subjectId) : null;
    if (!user) return "missing";

    const orConditions = [{ userId: user._id }];
    if (user.email) {
        orConditions.push({ subjectEmail: user.email.toLowerCase() });
    }

    const consent = await ConsentRecord.findOne({
        purpose: purposeId,
        $or: orConditions,
    }).sort({ consentDate: -1 });

    return consent ? consent.status : "missing";
};

const hasGrantedConsent = async (subjectId, purposeId) => {
    const status = await getConsentStatus(subjectId, purposeId);
    return status === "granted";
};

module.exports = requireConsent;
module.exports.requireConsent = requireConsent;
module.exports.getConsentStatus = getConsentStatus;
module.exports.hasGrantedConsent = hasGrantedConsent;
