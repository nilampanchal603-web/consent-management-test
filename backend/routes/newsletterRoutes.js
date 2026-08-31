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

// POST /api/newsletter/unsubscribe — no consent gate: withdrawing consent
// must always be possible, even if the stored grant has already lapsed.
router.post("/unsubscribe", newsletterController.unsubscribeController);

module.exports = router;
