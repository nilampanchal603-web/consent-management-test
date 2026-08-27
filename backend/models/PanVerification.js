const mongoose = require("mongoose");

const panVerificationSchema = new mongoose.Schema(
  {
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

module.exports = mongoose.model("PanVerification", panVerificationSchema);