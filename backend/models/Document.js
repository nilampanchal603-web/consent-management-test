const mongoose = require("mongoose");

const DOCUMENT_TYPES = [
  "Aadhaar Demo",
  "PAN Demo",
  "Driving Licence Demo",
  "Passport Demo",
  "Address Proof Demo",
];

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    documentType: {
      type: String,
      required: true,
      trim: true,
      enum: DOCUMENT_TYPES,
    },

    fileName: {
      type: String,
      required: true,
      trim: true,
    },

    fileUrl: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      required: true,
      trim: true,
    },

    fileSize: {
      type: Number,
      required: true,
    },

    consent: {
      type: Boolean,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Document", documentSchema);
module.exports.DOCUMENT_TYPES = DOCUMENT_TYPES;