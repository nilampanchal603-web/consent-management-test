const crypto = require("crypto");
const mongoose = require("mongoose");
const Document = require("../models/Document");
const ConsentRecord = require("../models/ConsentRecord");
const cloudinary = require("../utils/cloudinary");
const { ORGANIZATION_ID, APPLICATION_ID } = require("../config/consentConfig");

const PURPOSE = "identity_document_processing";
const { DOCUMENT_TYPES } = Document;

const CONSENT_META = {
    purposeId: PURPOSE,
    source: "document_upload_form",
    sourceUrl: "/document-upload",
    noticeVersion: "v1",
    dataCategories: ["Identity Data", "Government ID Data"],
};

// Streams a memory-buffered file (from multer) to Cloudinary.
const streamToCloudinary = (buffer, folder) =>
    new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "auto",
            },
            (error, result) => {
                if (error) return reject(error);
                return resolve(result);
            }
        );
        uploadStream.end(buffer);
    });

/**
 * POST /api/documents/upload
 * multipart/form-data fields: documentType, file
 *
 * Auth   : requireAuth (req.userId)
 * Consent: requireConsent("identity_document_processing") middleware
 * Upload : uploadMiddleware (multer, memory storage, PDF/JPG/PNG, 5MB max)
 * SECURITY: file bytes/paths are never logged; only a generic success message is.
 */
const uploadDocument = async (req, res) => {
    try {
        const { documentType } = req.body;

        if (!documentType || !DOCUMENT_TYPES.includes(documentType)) {
            return res.status(400).json({
                success: false,
                message: `documentType must be one of: ${DOCUMENT_TYPES.join(", ")}`,
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "A file (PDF, JPG or PNG) is required",
            });
        }

        const result = await streamToCloudinary(
            req.file.buffer,
            `identity-documents/${req.userId}`
        );

        const record = await Document.create({
            userId: req.userId,
            documentType,
            fileName: req.file.originalname,
            fileUrl: result.secure_url,
            publicId: result.public_id,
            fileSize: req.file.size,
            consent: true,
        });

        // Create a separate "granted" consent record for identity_document_processing
        await ConsentRecord.create({
            consentId: crypto.randomUUID(),
            userId: req.userId,
            subjectEmail: req.user?.email?.toLowerCase() || null,
            purpose: CONSENT_META.purposeId,
            status: "granted",
            consentDate: new Date(),
            noticeVersion: CONSENT_META.noticeVersion,
            source: CONSENT_META.source,
            application: APPLICATION_ID,
            organizationId: ORGANIZATION_ID,
            applicationId: APPLICATION_ID,
            sourceUrl: CONSENT_META.sourceUrl,
            dataCategories: CONSENT_META.dataCategories,
        });

        return res.status(201).json({
            success: true,
            message: "Document uploaded successfully",
            document: {
                id: record._id,
                documentType: record.documentType,
                fileName: record.fileName,
                fileUrl: record.fileUrl,
                fileSize: record.fileSize,
                uploadedAt: record.createdAt,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to upload document",
            err: error,
        });
    }
};

/**
 * GET /api/documents
 * Lists the logged-in user's uploaded documents (newest first).
 *
 * Auth: requireAuth (req.userId)
 */
const listDocuments = async (req, res) => {
    try {
        const records = await Document.find({ userId: req.userId }).sort({
            createdAt: -1,
        });

        return res.status(200).json({
            success: true,
            documents: records.map((record) => ({
                id: record._id,
                documentType: record.documentType,
                fileName: record.fileName,
                fileUrl: record.fileUrl,
                fileSize: record.fileSize,
                uploadedAt: record.createdAt,
            })),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch documents",
            err: error,
        });
    }
};

/**
 * DELETE /api/documents/:id
 * Deletes one of the logged-in user's documents, from both MongoDB and
 * Cloudinary.
 *
 * Auth: requireAuth (req.userId)
 */
const deleteDocument = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document id",
            });
        }

        const record = await Document.findOne({
            _id: req.params.id,
            userId: req.userId,
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Document not found",
            });
        }

        // Delete from Cloudinary
        if (record.publicId) {
            try {
                await cloudinary.uploader.destroy(record.publicId, {
                    resource_type: "auto",
                });

            } catch (cloudinaryError) {
                console.error(
                    "CLOUDINARY DELETE ERROR:",
                    cloudinaryError.message
                );
            }
        }

        // Delete from MongoDB
        await record.deleteOne();
        return res.status(200).json({
            success: true,
            message: "Document deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to delete document",
        });
    }
};

module.exports = { uploadDocument, listDocuments, deleteDocument };
