const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const { submitPan } = require("../controllers/panController");

// POST /api/kyc/pan
router.post(
    "/",
    requireAuth,
    requireConsent("kyc_pan_verification", {
        failureMessage: "PAN verification consent is required",
    }),
    submitPan
);

module.exports = router;
