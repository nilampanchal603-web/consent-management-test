const mongoose = require("mongoose");

const marketingPreferencesSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    email: {
      type: Boolean,
      default: false,
    },

    sms: {
      type: Boolean,
      default: false,
    },

    whatsapp: {
      type: Boolean,
      default: false,
    },

    phone: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "MarketingPreferences",
  marketingPreferencesSchema
);
