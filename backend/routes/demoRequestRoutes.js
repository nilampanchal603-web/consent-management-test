const express = require("express");
const router = express.Router();

const demoRequestController = require("../controllers/demoRequestController");
const requireConsent = require("../middleware/consentMiddleware");

router.post(
    "/",
    requireConsent("sales_demo_request", {
        failureMessage: "Demo request consent is required",
    }),
    demoRequestController
);

module.exports = router;
