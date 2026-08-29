const mongoose = require("mongoose");

const consentRecordSchema = new mongoose.Schema(
    {
        consentId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        // Optional: set when the subject has a registered User account.
        // Public forms (newsletter, contact) identify the subject by email.
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        subjectEmail: {
            type: String,
            trim: true,
            lowercase: true,
            default: null,
        },

        purpose: {
            type: String,
            required: true,
            trim: true,
        },

        status: {
            type: String,
            enum: ["granted", "withdrawn", "pending"],
            default: "pending",
        },

        consentDate: {
            type: Date,
            required: true,
            default: Date.now,
        },

        withdrawalDate: {
            type: Date,
            default: null,
        },

        noticeVersion: {
            type: String,
            required: true,
            trim: true,
        },

        source: {
            type: String,
            required: true,
            trim: true,
        },

        application: {
            type: String,
            required: true,
            trim: true,
        },

        // Consent metadata
        organizationId: {
            type: String,
            trim: true,
            default: null,
        },

        applicationId: {
            type: String,
            trim: true,
            default: null,
        },

        sourceUrl: {
            type: String,
            trim: true,
            default: null,
        },

        dataCategories: {
            type: [String],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("ConsentRecord", consentRecordSchema);
