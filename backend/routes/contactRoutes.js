const express = require("express");
const router = express.Router();

const contactController = require("../controllers/contactController");
const requireConsent = require("../middleware/consentMiddleware");

router.post(
    "/contact",
    requireConsent("contact_enquiry"),
    contactController
);

module.exports = router;