const mongoose = require("mongoose");

const KYC_STATUSES = ["pending", "verified", "rejected", "not_submitted"];

const panVerificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    panNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    consentAccepted: {
      type: Boolean,
      default: true,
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

module.exports = mongoose.model("PanVerification", panVerificationSchema);
