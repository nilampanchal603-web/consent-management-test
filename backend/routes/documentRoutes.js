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

// POST /api/documents/upload
router.post(
    "/upload",
    requireAuth,
    requireConsent("identity_document_processing", {
        failureMessage: "Identity document processing consent is required",
    }),
    handleUpload,
    uploadDocument
);

// GET /api/documents
router.get("/", requireAuth, listDocuments);

// DELETE /api/documents/:id
router.delete("/:id", requireAuth, deleteDocument);

module.exports = router;
