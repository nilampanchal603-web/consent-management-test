const mongoose = require("mongoose");

/**
 * User Profile.
 *
 * One profile per user (keyed by userId). Consent for "profile_management" is
 * enforced by middleware on the route — NO consent fields are stored here.
 */
const profileSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        fullName: { type: String, trim: true },
        email: { type: String, trim: true, lowercase: true },
        phone: { type: String, trim: true },
        dateOfBirth: { type: Date },
        gender: { type: String, trim: true },
        address: { type: String, trim: true },
        city: { type: String, trim: true },
        state: { type: String, trim: true },
        pincode: { type: String, trim: true },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Profile", profileSchema);
