const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const { createSupportTicket } = require("../controllers/supportTicketController");

// POST /api/support/ticket
router.post(
    "/ticket",
    requireAuth,
    requireConsent("customer_support", {
        failureMessage: "Customer support consent is required",
    }),
    createSupportTicket
);

module.exports = router;
