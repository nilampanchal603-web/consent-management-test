const mongoose = require("mongoose");

const aadhaarVerificationSchema = new mongoose.Schema(
  {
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
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AadhaarVerification",aadhaarVerificationSchema);