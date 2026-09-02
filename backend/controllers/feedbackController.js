const mongoose = require("mongoose");
const Feedback = require("../models/Feedback");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Service feedback form.
 *
 * Consent for purpose "service_feedback" is validated by the
 * requireConsent("service_feedback") middleware BEFORE this controller runs,
 * so feedback is only ever persisted after consent has passed. Consent
 * itself is never stored on the Feedback document — it lives only in the
 * existing ConsentRecord collection.
 *
 * Purpose ID: service_feedback
 */
const feedbackController = async (req, res) => {
    try {
            const { name, email, rating, feedback } = req.body;

        if (!name || !email || rating === undefined || rating === null || !feedback) {
            return res.status(400).json({
                success: false,
                message: "name, email, rating and feedback are required",
            });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "email must be a valid email address",
            });
        }

        const ratingValue = Number(rating);
        if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
            return res.status(400).json({
                success: false,
                message: "rating must be an integer between 1 and 5",
            });
        }

        // Attach the logged-in user's id when available, without requiring
        // authentication for this public feedback form.
        const rawUserId = req.headers["x-user-id"];
        const userId =
            rawUserId && mongoose.Types.ObjectId.isValid(rawUserId)
                ? rawUserId
                : null;

          const record = await Feedback.create({
            userId,
            name: String(name).trim(),
            email: normalizedEmail,
            rating: ratingValue,
            feedback: String(feedback).trim(),
        });
      

        return res.status(201).json({
            success: true,
            message: "Feedback submitted successfully",
            feedback: {
                id: record._id,
                name: record.name,
                email: record.email,
                rating: record.rating,
                feedback: record.feedback,
                createdAt: record.createdAt,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to submit feedback",
            err: error,
        });
    }
};

module.exports = feedbackController;
