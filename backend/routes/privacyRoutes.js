const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const {
    requestData,
    requestAccountDeletion,
} = require("../controllers/privacyController");

// POST /api/privacy/data-request
router.post("/data-request", requireAuth, requestData);

// POST /api/privacy/delete-account
router.post("/delete-account", requireAuth, requestAccountDeletion);

module.exports = router;
