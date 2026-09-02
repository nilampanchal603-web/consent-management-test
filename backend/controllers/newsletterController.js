const crypto = require("crypto");

const Newsletter = require("../models/Newsletter");
const ConsentRecord = require("../models/ConsentRecord");
const User = require("../models/User");
const { ORGANIZATION_ID, APPLICATION_ID } = require("../config/consentConfig");

/**
 * Newsletter subscription.
 *
 * Consent for purpose "newsletter_marketing" is validated by the
 * requireConsent("newsletter_marketing", ...) middleware BEFORE this controller
 * runs, so a subscription + consent record are only created after consent passes.
 *
 * Purpose ID:     newsletter_marketing   (kept separate from account_creation)
 * Data category:  contact_email
 */

// Fixed consent metadata for the newsletter form
const CONSENT_META = {
    organizationId: ORGANIZATION_ID,
    applicationId: APPLICATION_ID,
    purposeId: "newsletter_marketing",
    source: "newsletter_form",
    sourceUrl: "/newsletter",
    noticeVersion: "v1",
    dataCategories: ["contact_email"],
};

const newsletterController = async (req, res) => {
    try {
        const { email, firstName, consent } = req.body;

        // Validation
        if (!email || !firstName) {
            return res.status(400).json({
                success: false,
                message: "email and firstName are required",
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            return res.status(400).json({
                success: false,
                message: "A valid email is required",
            });
        }

        if (consent !== true) {
            return res.status(403).json({
                success: false,
                message: "Newsletter consent is required",
                purpose: CONSENT_META.purposeId,
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // Link to a registered user when one exists (optional)
        const user = await User.findOne({ email: normalizedEmail });

        // Save / update the newsletter subscription
        await Newsletter.findOneAndUpdate(
            { email: normalizedEmail },
            { email: normalizedEmail, firstName, marketingConsent: true },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        // Create a separate "granted" consent record for newsletter_marketing
        await ConsentRecord.create({
            consentId: crypto.randomUUID(),
            userId: user ? user._id : null,
            subjectEmail: normalizedEmail,
            purpose: CONSENT_META.purposeId,
            status: "granted",
            consentDate: new Date(),
            noticeVersion: CONSENT_META.noticeVersion,
            source: CONSENT_META.source,
            application: CONSENT_META.applicationId,
            organizationId: CONSENT_META.organizationId,
            applicationId: CONSENT_META.applicationId,
            sourceUrl: CONSENT_META.sourceUrl,
            dataCategories: CONSENT_META.dataCategories,
        });

        return res.status(201).json({
            success: true,
            message: "Newsletter subscription successful",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to subscribe to newsletter",
            err: error,
        });
    }
};

/**
 * POST /api/newsletter/unsubscribe
 * Body: { email }
 *
 * Marks the subscription's marketingConsent off and withdraws the latest
 * "newsletter_marketing" ConsentRecord for this email, if one is granted.
 */
const unsubscribeController = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "email is required",
            });
        }

        const normalizedEmail = String(email).toLowerCase().trim();

        const subscription = await Newsletter.findOneAndUpdate(
            { email: normalizedEmail },
            { $set: { marketingConsent: false } },
            { new: true }
        );

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "No newsletter subscription found for this email",
            });
        }

        const consent = await ConsentRecord.findOne({
            subjectEmail: normalizedEmail,
            purpose: CONSENT_META.purposeId,
        }).sort({ consentDate: -1 });

        if (consent && consent.status === "granted") {
            consent.status = "withdrawn";
            consent.withdrawalDate = new Date();
            await consent.save();
        }

        return res.status(200).json({
            success: true,
            message: "Unsubscribed from newsletter successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to unsubscribe from newsletter",
            err: error,
        });
    }
};

module.exports = newsletterController;
module.exports.unsubscribeController = unsubscribeController;
