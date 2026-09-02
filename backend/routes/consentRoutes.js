const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const {
    listConsents,
    getConsentByPurpose,
    grantConsent,
    withdrawConsent,
} = require("../controllers/consentController");

// GET /api/consents
router.get("/", requireAuth, listConsents);

// Legacy body-based endpoints (used by the consent SDK) — keep BEFORE the
// "/:purposeId" routes so the literal paths win.
router.post("/grant", requireAuth, grantConsent);
router.post("/withdraw", requireAuth, withdrawConsent);

// RESTful purpose-scoped endpoints
router.get("/:purposeId", requireAuth, getConsentByPurpose);
router.post("/:purposeId/grant", requireAuth, grantConsent);
router.post("/:purposeId/withdraw", requireAuth, withdrawConsent);

module.exports = router;
