const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const {
    submitBankDetails,
    getBankDetails,
    updateBankDetails,
    deleteBankDetails,
} = require("../controllers/bankDetailsController");

// POST /api/bank-details
router.post(
    "/",
    requireAuth,
    requireConsent("bank_account_processing", {
        failureMessage: "Bank account processing consent is required",
    }),
    submitBankDetails
);

// GET /api/bank-details
router.get("/", requireAuth, getBankDetails);

// PUT /api/bank-details
router.put(
    "/",
    requireAuth,
    requireConsent("bank_account_processing", {
        failureMessage: "Bank account processing consent is required",
    }),
    updateBankDetails
);

// DELETE /api/bank-details
router.delete("/", requireAuth, deleteBankDetails);

module.exports = router;
