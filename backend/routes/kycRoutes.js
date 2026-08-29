const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const { getKycStatus } = require("../controllers/kycController");

// GET /api/kyc/status - masked KYC verification status for the logged-in user
router.get("/status", requireAuth, getKycStatus);

module.exports = router;
