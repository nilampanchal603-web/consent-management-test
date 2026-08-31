const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const {
    submitEmployment,
    getEmployment,
    updateEmployment,
    deleteEmployment,
} = require("../controllers/employmentController");

// POST /api/employment
router.post(
    "/",
    requireAuth,
    requireConsent("employment_information", {
        failureMessage: "Employment information consent is required",
    }),
    submitEmployment
);

// GET /api/employment
router.get("/", requireAuth, getEmployment);

// PUT /api/employment
router.put(
    "/",
    requireAuth,
    requireConsent("employment_information", {
        failureMessage: "Employment information consent is required",
    }),
    updateEmployment
);

// DELETE /api/employment
router.delete("/", requireAuth, deleteEmployment);

module.exports = router;
