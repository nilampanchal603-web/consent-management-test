const Profile = require("../models/Profile");

const PROFILE_FIELDS = [
    "fullName",
    "email",
    "phone",
    "dateOfBirth",
    "gender",
    "address",
    "city",
    "state",
    "pincode",
];

/**
 * GET /api/profile
 * Returns the authenticated user's profile. If no profile document exists yet,
 * a base profile is seeded from the User account fields.
 */
const getProfile = async (req, res) => {
    try {
        let profile = await Profile.findOne({ userId: req.userId });

        if (!profile) {
            profile = {
                userId: req.userId,
                fullName: req.user.fullName,
                email: req.user.email,
                phone: req.user.phone,
                dateOfBirth: req.user.dateOfBirth || null,
                gender: req.user.gender || null,
                address: req.user.address || null,
                city: req.user.city || null,
                state: req.user.state || null,
                pincode: req.user.pincode || null,
            };
        }

        return res.status(200).json({
            success: true,
            profile,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch profile",
            err: error,
        });
    }
};

/**
 * PUT /api/profile
 * Creates or updates the authenticated user's profile.
 * Consent ("profile_management") is enforced by route middleware; this
 * controller never creates or touches consent records.
 */
const updateProfile = async (req, res) => {
    try {
        const update = {};
        for (const field of PROFILE_FIELDS) {
            if (req.body[field] !== undefined) {
                update[field] = req.body[field];
            }
        }

        const profile = await Profile.findOneAndUpdate(
            { userId: req.userId },
            { $set: update, $setOnInsert: { userId: req.userId } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            profile,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update profile",
            err: error,
        });
    }
};

module.exports = { getProfile, updateProfile };
