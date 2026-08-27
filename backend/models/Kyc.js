const mongoose = require("mongoose");

const kycSchema = new mongoose.Schema(
  {
    aadhaarNumber: {
      type: String,
    },

    aadhaarStatus: {
      type: String,
      default: "Pending",
    },

    panNumber: {
      type: String,
    },

    panStatus: {
      type: String,
      default: "Pending",
    },

    accountNumber: {
      type: String,
    },

    bankStatus: {
      type: String,
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Kyc", kycSchema);