const express = require("express");
const router = express.Router();

const requireAuth = require("../middleware/authMiddleware");
const requireConsent = require("../middleware/consentMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
    uploadDocument,
    listDocuments,
    deleteDocument,
} = require("../controllers/documentController");

// Converts multer errors (bad file type / too large) into a clean 400 response
// instead of letting them fall through to the default Express error handler.
const handleUpload = (req, res, next) => {
    upload.single("file")(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: err.message || "File upload failed",
            });
        }
        return next();
    });
};

// multipart/form-data fields arrive as strings; normalize the consent flag to a
// boolean so requireConsent's explicit-flag branch (public-form style) accepts
// it. Local to this route — the shared middleware is unchanged.
const normalizeConsentFlag = (req, res, next) => {
    if (typeof req.body?.consent === "string") {
        req.body.consent = req.body.consent === "true";
    }
    next();
};

// POST /api/documents/upload
// handleUpload (multer) runs first so the `consent` form field is parsed before
// requireConsent reads it.
router.post(
    "/upload",
    requireAuth,
    handleUpload,
    normalizeConsentFlag,
    requireConsent("identity_document_processing", {
        failureMessage: "Identity document processing consent is required",
    }),
    uploadDocument
);

// GET /api/documents
router.get("/", requireAuth, listDocuments);

// DELETE /api/documents/:id
router.delete("/:id", requireAuth, deleteDocument);

module.exports = router;
