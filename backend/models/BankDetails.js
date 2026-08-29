const mongoose = require("mongoose");

const KYC_STATUSES = ["pending", "verified", "rejected", "not_submitted"];

const bankDetailsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    accountHolderName: {
      type: String,
      required: true,
      trim: true,
    },

    bankName: {
      type: String,
      required: true,
      trim: true,
    },

    accountNumber: {
      type: String,
      required: true,
      trim: true,
    },

    ifscCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    accountType: {
      type: String,
      required: true,
      trim: true,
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

module.exports = mongoose.model("BankDetails", bankDetailsSchema);
