 require("dotenv").config();

const express = require("express");
const cors = require("cors");
const app = express();

const connectDB = require("./utils/db");

connectDB();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5000;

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

// Employment information
const employmentRoutes = require("./routes/employmentRoutes");
app.use("/api/employment", employmentRoutes);

// Document upload
const documentRoutes = require("./routes/documentRoutes");
app.use("/api/documents", documentRoutes);

// Marketing preferences
const marketingPreferenceRoutes = require("./routes/marketingPreferenceRoutes");
app.use("/api/preferences/marketing", marketingPreferenceRoutes);

// Support ticket
const supportTicketRoutes = require("./routes/supportTicketRoutes");
app.use("/api/support", supportTicketRoutes);

// Feedback
const feedbackRoutes = require("./routes/feedbackRoutes");
app.use("/api", feedbackRoutes);

// Consent settings (list / grant / withdraw)
const consentRoutes = require("./routes/consentRoutes");
app.use("/api/consents", consentRoutes);

// Privacy settings (data request / account deletion) — PRD Section 22
const privacyRoutes = require("./routes/privacyRoutes");
app.use("/api/privacy", privacyRoutes);

// Test route
app.get("/", (req, res) => {
    res.json({
        message: "Server is running"
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});