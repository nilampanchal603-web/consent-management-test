const mongoose = require("mongoose");

const marketingPreferencesSchema = new mongoose.Schema(
  {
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

    calls: {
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