const userSchema = require("../models/User");

const signupController = async (req, res) => {
    try {
        const { fullName, email, phone, password, country } = req.body;

        // Check required fields
        if (!fullName || !email || !phone || !password || !country) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check existing user
        const existingUser = await userSchema.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Create new user
        const newUser = await userSchema.create({ fullName, email, phone, password, country });

        return res.status(201).json({
            message: "User signup successfully",
            data: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                phone: newUser.phone,
                country: newUser.country
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error while signup",
            err: error
        });
    }
};

module.exports = signupController