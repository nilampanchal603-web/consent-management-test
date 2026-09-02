const crypto = require("crypto");

const Contact = require("../models/Contact");
const ConsentRecord = require("../models/ConsentRecord");
const User = require("../models/User");
const { ORGANIZATION_ID, APPLICATION_ID } = require("../config/consentConfig");

/**
 * Contact Us enquiry.
 *
 * Consent for purpose "contact_enquiry" is validated by the
 * requireConsent("contact_enquiry") middleware BEFORE this controller runs,
 * so the enquiry is only ever persisted after consent has passed. That
 * middleware only *gates* the request (public-form explicit consent flag) —
 * it never writes a ConsentRecord — so this controller creates the record
 * itself, the same way newsletterController / demoRequestController do for
 * their own public-form purposes.
 *
 * Purpose ID:     contact_enquiry
 * Data categories: Identity Data, Contact Data, Communication Data
 */
const CONSENT_META = {
    organizationId: ORGANIZATION_ID,
    applicationId: APPLICATION_ID,
    purposeId: "contact_enquiry",
    source: "contact_form",
    sourceUrl: "/contact",
    noticeVersion: "v1",
    dataCategories: ["Identity Data", "Contact Data", "Communication Data"],
};

const contactController = async (req, res) => {
    try {
        const { name, email, phone, company, message, consent } = req.body;

        // Check required fields
        if (
            !name ||
            !email ||
            !phone ||
            !company ||
            !message ||
            consent === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // Persist the enquiry (consent already validated by middleware)
        await Contact.create({
            name,
            email,
            phone,
            company,
            message,
            consent: true,
        });

        const normalizedEmail = email.toLowerCase().trim();

        // Link to a registered user when one exists (optional)
        const user = await User.findOne({ email: normalizedEmail });

        // Create a separate "granted" consent record for contact_enquiry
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
            message: "Contact enquiry submitted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to submit contact enquiry",
            err: error,
        });
    }
};

module.exports = contactController;
