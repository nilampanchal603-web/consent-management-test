const express = require("express");
const router = express.Router();

const feedbackController = require("../controllers/feedbackController");
const requireConsent = require("../middleware/consentMiddleware");

router.post(
    "/feedback",
    requireConsent("service_feedback"),
    feedbackController
);

module.exports = router;
