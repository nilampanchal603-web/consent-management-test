const express = require("express");

const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");

const {
    createSupportTicket,
    getSupportTickets
} = require("../controllers/supportTicketController");

// POST /api/support/ticket
router.post(
    "/ticket",
    requireAuth,
    requireConsent("customer_support", {
        failureMessage: "Customer support consent is required",
    }),
    createSupportTicket
);

// GET /api/support/tickets
router.get(
    "/tickets",
    requireAuth,
    getSupportTickets
);

module.exports = router;
