const mongoose = require("mongoose");

const KYC_STATUSES = ["pending", "verified", "rejected", "not_submitted"];

/**
 * Per-user KYC record for the /kyc page.
 *
 * Holds the raw (dummy/test) Aadhaar / PAN / bank values plus the verification
 * status of each. The API layer NEVER returns these raw values - it returns
 * masked representations only.
 */
const kycSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    aadhaarNumber: { type: String, default: null },
    aadhaarStatus: {
      type: String,
      enum: KYC_STATUSES,
      default: "not_submitted",
    },

    panNumber: { type: String, default: null },
    panStatus: {
      type: String,
      enum: KYC_STATUSES,
      default: "not_submitted",
    },

    accountNumber: { type: String, default: null },
    bankStatus: {
      type: String,
      enum: KYC_STATUSES,
      default: "not_submitted",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Kyc", kycSchema);
module.exports.KYC_STATUSES = KYC_STATUSES;
