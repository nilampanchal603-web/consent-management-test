const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const { submitBankDetails } = require("../controllers/bankDetailsController");

// POST /api/bank-details
router.post(
    "/",
    requireAuth,
    requireConsent("bank_account_processing", {
        failureMessage: "Bank account processing consent is required",
    }),
    submitBankDetails
);

module.exports = router;
