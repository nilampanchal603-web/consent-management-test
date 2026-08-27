const mongoose = require("mongoose");

const supportTicketSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    subject: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Cloudinary file details
    attachmentUrl: {
      type: String,
      required: true,
      trim: true,
    },

    attachmentPublicId: {
      type: String,
      required: true,
      trim: true,
    },

    attachmentFileName: {
      type: String,
      required: true,
      trim: true,
    },

    attachmentFileSize: {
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

module.exports = mongoose.model("SupportTicket", supportTicketSchema);