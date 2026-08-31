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
     
        const profile = await Profile.findOne({ userId: req.userId });

        // User account (authMiddleware) fields used as fallback source
        const userData = {
            fullName: req.user.fullName,
            email: req.user.email,
            phone: req.user.phone,
            dateOfBirth: req.user.dateOfBirth,
            gender: req.user.gender,
            address: req.user.address,
            city: req.user.city,
            state: req.user.state,
            pincode: req.user.pincode,
        };

        const isMissing = (value) =>
            value === undefined || value === null || value === "";

        let responseProfile;
        if (!profile) {
            // No profile yet: return the User data as the profile
            responseProfile = {
                userId: req.userId,
                ...userData,
            };
        } else {
            // Profile exists: preserve its values, fill only missing fields
            responseProfile = { ...profile.toObject() };
            for (const field of PROFILE_FIELDS) {
                if (isMissing(responseProfile[field]) && !isMissing(userData[field])) {
                    responseProfile[field] = userData[field];
                }
            }
        }

        return res.status(200).json({
            success: true,
            profile: responseProfile,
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
