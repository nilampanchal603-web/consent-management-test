const mongoose = require("mongoose");

const KYC_STATUSES = ["pending", "verified", "rejected", "not_submitted"];

const aadhaarVerificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    aadhaarNumber: {
      type: String,
      required: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    consentAccepted: {
      type: Boolean,
      required: true,
    },

    status: {
      type: String,
      enum: KYC_STATUSES,
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AadhaarVerification", aadhaarVerificationSchema);
