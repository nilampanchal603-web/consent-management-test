const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const { submitAadhaar } = require("../controllers/aadhaarController");

// POST /api/kyc/aadhaar
router.post(
    "/",
    requireAuth,
    requireConsent("kyc_aadhaar_verification", {
        failureMessage: "Aadhaar verification consent is required",
    }),
    submitAadhaar
);

module.exports = router;
