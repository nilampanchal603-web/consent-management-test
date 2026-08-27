const mongoose = require("mongoose");

const privacySettingsSchema = new mongoose.Schema(
    {
        // Kis user ki privacy settings hain
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        // Privacy Notice
        privacyNotice: {
            version: {
                type: String,
                required: true,
                default: "v1.0",
            },

            lastUpdated: {
                type: Date,
                default: Date.now,
            },
        },

        // Consent Settings
        consentSettings: {
            accountCreation: {
                type: String,
                enum: ["granted", "off", "withdrawn"],
                default: "granted",
            },

            marketingCommunications: {
                type: String,
                enum: ["granted", "off", "withdrawn"],
                default: "off",
            },

            analyticsUsageTracking: {
                type: String,
                enum: ["granted", "off", "withdrawn"],
                default: "off",
            },

            personalization: {
                type: String,
                enum: ["granted", "off", "withdrawn"],
                default: "off",
            },
        },

        // Data Collection Categories
        dataCategories: {
            identityData: {
                type: Boolean,
                default: true,
            },

            contactData: {
                type: Boolean,
                default: true,
            },

            usageData: {
                type: Boolean,
                default: false,
            },

            deviceData: {
                type: Boolean,
                default: false,
            },

            marketingData: {
                type: Boolean,
                default: false,
            },
        },

        // Data Request
        dataRequest: {
            requested: {
                type: Boolean,
                default: false,
            },

            requestedAt: {
                type: Date,
                default: null,
            },
        },

        // Consent Withdrawal
        consentWithdrawal: {
            withdrawn: {
                type: Boolean,
                default: false,
            },

            withdrawnAt: {
                type: Date,
                default: null,
            },
        },

        // Account deletion request/status
        accountDeletion: {
            requested: {
                type: Boolean,
                default: false,
            },

            requestedAt: {
                type: Date,
                default: null,
            },
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("PrivacySettings",privacySettingsSchema);