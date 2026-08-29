const Contact = require("../models/Contact");

/**
 * Contact Us enquiry.
 *
 * Consent for purpose "contact_enquiry" is validated by the
 * requireConsent("contact_enquiry") middleware BEFORE this controller runs,
 * so the enquiry is only ever persisted after consent has passed.
 *
 * Purpose ID:     contact_enquiry
 * Data categories: Identity Data, Contact Data, Communication Data
 */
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
