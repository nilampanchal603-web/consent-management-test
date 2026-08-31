const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const {
    listConsents,
    grantConsent,
    withdrawConsent,
} = require("../controllers/consentController");

// GET /api/consents
router.get("/", requireAuth, listConsents);

// POST /api/consents/grant
router.post("/grant", requireAuth, grantConsent);

// POST /api/consents/withdraw
router.post("/withdraw", requireAuth, withdrawConsent);

module.exports = router;
