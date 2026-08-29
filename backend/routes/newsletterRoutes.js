const express = require("express");
const router = express.Router();

const newsletterController = require("../controllers/newsletterController");
const requireConsent = require("../middleware/consentMiddleware");

router.post(
    "/subscribe",
    requireConsent("newsletter_marketing", {
        failureMessage: "Newsletter consent is required",
    }),
    newsletterController
);

module.exports = router;
