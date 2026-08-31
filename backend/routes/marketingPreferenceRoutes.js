const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const {
    getMarketingPreferences,
    updateMarketingPreferences,
} = require("../controllers/marketingPreferenceController");

// GET /api/preferences/marketing
router.get("/", requireAuth, getMarketingPreferences);

// PUT /api/preferences/marketing
router.put("/", requireAuth, updateMarketingPreferences);

module.exports = router;
