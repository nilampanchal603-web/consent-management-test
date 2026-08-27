const mongoose = require("mongoose");

const consentRecordSchema = new mongoose.Schema(
    {
        consentId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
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
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("ConsentRecord", consentRecordSchema);