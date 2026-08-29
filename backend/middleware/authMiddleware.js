const mongoose = require("mongoose");
const User = require("../models/User");

/**
 * Authentication middleware.
 *
 * NOTE: this project has no JWT layer (no `jsonwebtoken` dependency, the login
 * controller does not issue a token). It follows the same convention already
 * used by consentMiddleware: the authenticated subject is supplied as the
 * `x-user-id` header (a User _id). `userId` in the body/query is accepted as a
 * fallback. When a real JWT layer is added later, only this file needs to change.
 *
 * On success it sets `req.userId` and `req.user`.
 */
const requireAuth = async (req, res, next) => {
    try {
        const userId =
            req.headers["x-user-id"] ||
            req.body?.userId ||
            req.query?.userId;
        
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        req.userId = user._id;
        req.user = user;
        return next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Authentication failed",
            err: error,
        });
    }
};

module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
