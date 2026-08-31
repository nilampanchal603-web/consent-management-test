const MarketingPreferences = require("../models/MarketingPreferences");
const { getConsentStatus, hasGrantedConsent } = require("../middleware/consentMiddleware");

const CHANNELS = ["email", "sms", "whatsapp", "phone"];

const CHANNEL_PURPOSE_MAP = {
    email: "marketing_email",
    sms: "marketing_sms",
    whatsapp: "marketing_whatsapp",
    phone: "marketing_phone",
};

/**
 * GET /api/preferences/marketing
 * Returns the logged-in user's 4 marketing channel preferences.
 * Each channel's effective `enabled` state is the stored preference AND a
 * currently granted consent for that channel's purpose — a withdrawn/missing
 * consent always reports as disabled, regardless of the stored preference.
 *
 * Auth: requireAuth (req.userId)
 */
const getMarketingPreferences = async (req, res) => {
    try {
        let pref = await MarketingPreferences.findOne({ userId: req.userId });
        if (!pref) {
            pref = await MarketingPreferences.create({ userId: req.userId });
        }

        const preferences = {};
        for (const channel of CHANNELS) {
            const consentStatus = await getConsentStatus(
                req.userId,
                CHANNEL_PURPOSE_MAP[channel]
            );
            preferences[channel] = {
                enabled: Boolean(pref[channel]) && consentStatus === "granted",
                consentStatus,
            };
        }

        return res.status(200).json({ success: true, preferences });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch marketing preferences",
            err: error,
        });
    }
};

/**
 * PUT /api/preferences/marketing
 * Body: any subset of { email, sms, whatsapp, phone } booleans.
 *
 * Each channel is applied independently:
 *   - false (opt-out) is always allowed, no consent required.
 *   - true (opt-in) is only applied if that channel's purpose currently has
 *     a granted ConsentRecord; otherwise it is left/kept disabled and
 *     reported back in `blockedChannels`.
 *
 * If every requested channel was an opt-in and every one was blocked
 * (nothing in the request could be applied), the whole request is rejected
 * with 403 — consistent with how consent failures are reported elsewhere.
 *
 * Auth: requireAuth (req.userId)
 */
const updateMarketingPreferences = async (req, res) => {
    try {
        const body = req.body || {};
        const requestedChannels = CHANNELS.filter((channel) =>
            Object.prototype.hasOwnProperty.call(body, channel)
        );

        if (requestedChannels.length === 0) {
            return res.status(400).json({
                success: false,
                message: `At least one of ${CHANNELS.join(", ")} must be provided`,
            });
        }

        for (const channel of requestedChannels) {
            if (typeof body[channel] !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: `${channel} must be a boolean`,
                });
            }
        }

        let pref = await MarketingPreferences.findOne({ userId: req.userId });
        if (!pref) {
            pref = new MarketingPreferences({ userId: req.userId });
        }

        const blockedChannels = [];
        let appliedAny = false;

        for (const channel of requestedChannels) {
            const requestedValue = body[channel];

            if (requestedValue === false) {
                pref[channel] = false;
                appliedAny = true;
                continue;
            }

            const purpose = CHANNEL_PURPOSE_MAP[channel];
            const granted = await hasGrantedConsent(req.userId, purpose);

            if (granted) {
                pref[channel] = true;
                appliedAny = true;
            } else {
                pref[channel] = false;
                blockedChannels.push({
                    channel,
                    purpose,
                    reason: "Consent missing or withdrawn for this channel",
                });
            }
        }

        if (!appliedAny) {
            return res.status(403).json({
                success: false,
                message:
                    "None of the requested channels could be enabled — consent missing or withdrawn",
                blockedChannels,
            });
        }

        await pref.save();

        const preferences = {};
        for (const channel of CHANNELS) {
            preferences[channel] = { enabled: Boolean(pref[channel]) };
        }

        return res.status(200).json({
            success: true,
            message: "Marketing preferences updated",
            preferences,
            blockedChannels,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update marketing preferences",
            err: error,
        });
    }
};

module.exports = { getMarketingPreferences, updateMarketingPreferences };
