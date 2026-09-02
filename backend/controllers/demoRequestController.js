const crypto = require("crypto");

const DemoRequest = require("../models/DemoRequest");
const ConsentRecord = require("../models/ConsentRecord");
const User = require("../models/User");
const { ORGANIZATION_ID, APPLICATION_ID } = require("../config/consentConfig");

/**
 * Request Demo.
 *
 * Consent for purpose "sales_demo_request" is validated by the
 * requireConsent("sales_demo_request", ...) middleware BEFORE this controller
 * runs, so a demo request + consent record are only created after consent passes.
 *
 * Purpose ID:      sales_demo_request
 * Data categories: contact_email, contact_phone, professional_details
 */

const CONSENT_META = {
    organizationId: ORGANIZATION_ID,
    applicationId: APPLICATION_ID,
    purposeId: "sales_demo_request",
    source: "demo_request_form",
    sourceUrl: "/request-demo",
    noticeVersion: "v1",
    dataCategories: ["contact_email", "contact_phone", "professional_details"],
};

const demoRequestController = async (req, res) => {
    try {
        const {
            name,
            workEmail,
            phone,
            companyName,
            jobTitle,
            companySize,
            message,
            consent,
        } = req.body;

        // Validation
        if (
            !name ||
            !workEmail ||
            !phone ||
            !companyName ||
            !jobTitle ||
            !companySize ||
            !message ||
            consent === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(workEmail)) {
            return res.status(400).json({
                success: false,
                message: "A valid workEmail is required",
            });
        }

        if (consent !== true) {
            return res.status(403).json({
                success: false,
                message: "Demo request consent is required",
                purpose: CONSENT_META.purposeId,
            });
        }

        const normalizedEmail = workEmail.toLowerCase().trim();

        // Link to a registered user when one exists (optional)
        const user = await User.findOne({ email: normalizedEmail });

        // Save the demo request
        await DemoRequest.create({
            name,
            workEmail: normalizedEmail,
            phone,
            companyName,
            jobTitle,
            companySize,
            message,
            consent: true,
        });

        // Create a separate "granted" consent record for sales_demo_request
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
            message: "Demo request submitted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to submit demo request",
            err: error,
        });
    }
};

module.exports = demoRequestController;
