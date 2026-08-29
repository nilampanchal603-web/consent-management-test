const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const { getProfile, updateProfile } = require("../controllers/profileController");

// Read profile — auth only
router.get("/", requireAuth, getProfile);

// Create / update profile — auth + existing "profile_management" consent.
// requireConsent only READS an existing granted ConsentRecord; it never
// creates one, so no consent record is written on every update.
router.put(
    "/",
    (req, res, next) => {
        console.log("========== PROFILE PUT ROUTE HIT ==========");
        console.log("BODY:", req.body);
        console.log("USER ID:", req.headers["x-user-id"]);
        next();
    },
    requireAuth,
    requireConsent("profile_management", {
        failureMessage: "Profile management consent is required"
    }),
    updateProfile
);

module.exports = router;
