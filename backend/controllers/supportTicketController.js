const SupportTicket = require("../models/SupportTicket");

const PURPOSE = "customer_support";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

/**
 * POST /api/support/ticket
 * Fields: name, email, phone, subject, description, attachment (optional)
 *
 * Auth   : requireAuth (req.userId)
 * Consent: requireConsent("customer_support") middleware
 * SECURITY: ticket contents are never logged, only a generic success message is.
 */
const createSupportTicket = async (req, res) => {
    try {
        const { name, email, phone, subject, description, attachment } =
            req.body;

        if (!name || !email || !phone || !subject || !description) {
            return res.status(400).json({
                success: false,
                message:
                    "name, email, phone, subject and description are required",
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "email must be a valid email address",
            });
        }

        const normalizedPhone = String(phone).replace(/\s/g, "");
        if (!PHONE_REGEX.test(normalizedPhone)) {
            return res.status(400).json({
                success: false,
                message: "phone must be a 10-digit number",
            });
        }

        const ticket = await SupportTicket.create({
            userId: req.userId,
            name: String(name).trim(),
            email: normalizedEmail,
            phone: normalizedPhone,
            subject: String(subject).trim(),
            description: String(description).trim(),
            attachment: attachment ? String(attachment).trim() : null,
        });

        return res.status(201).json({
            success: true,
            message: "Support ticket created successfully",
            ticket: {
                id: ticket._id,
                name: ticket.name,
                email: ticket.email,
                phone: ticket.phone,
                subject: ticket.subject,
                description: ticket.description,
                attachment: ticket.attachment,
                status: ticket.status,
                createdAt: ticket.createdAt,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create support ticket",
            err: error,
        });
    }
};
const getSupportTickets = async (req, res) => {
    try {
        const tickets = await SupportTicket.find({
            userId: req.userId,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            tickets,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch support tickets",
            err: error,
        });
    }
};


module.exports = {
    createSupportTicket,
    getSupportTickets,
};
