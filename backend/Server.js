 require("dotenv").config();

const express = require("express");
const app = express();

const connectDB = require("./utils/db");

connectDB();

const PORT = process.env.PORT || 5000;

app.use(express.json());

// Signup routes
const signupRoutes = require("./routes/signupRoutes");
app.use("/", signupRoutes);

// Login routes
const loginRoutes = require("./routes/loginRoutes");
app.use("/", loginRoutes);

// Contact routes
const contactRoutes = require("./routes/contactRoutes");
app.use("/api", contactRoutes);

// Newsletter routes
const newsletterRoutes = require("./routes/newsletterRoutes");
app.use("/api/newsletter", newsletterRoutes);

// Demo request routes
const demoRequestRoutes = require("./routes/demoRequestRoutes");
app.use("/api/demo-request", demoRequestRoutes);

// Profile routes
const profileRoutes = require("./routes/profileRoutes");
app.use("/api/profile", profileRoutes);

// KYC routes
const kycRoutes = require("./routes/kycRoutes");
app.use("/api/kyc", kycRoutes);

// KYC - Aadhaar verification
const aadhaarRoutes = require("./routes/aadhaarRoutes");
app.use("/api/kyc/aadhaar", aadhaarRoutes);

// KYC - PAN verification
const panRoutes = require("./routes/panRoutes");
app.use("/api/kyc/pan", panRoutes);

// Bank details
const bankDetailsRoutes = require("./routes/bankDetailsRoutes");
app.use("/api/bank-details", bankDetailsRoutes);

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "Server is running"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});