const Employment = require("../models/Employment");

const PURPOSE = "employment_information";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

const REQUIRED_FIELDS = [
    "companyName",
    "jobTitle",
    "employeeId",
    "workEmail",
    "workPhone",
    "employmentType",
    "annualIncomeRange",
];

/**
 * Validates + normalizes the employment payload.
 * Returns { error } on failure, or { data } with the sanitized fields.
 */
const validateEmploymentPayload = (body) => {
    const {
        companyName,
        jobTitle,
        employeeId,
        workEmail,
        workPhone,
        employmentType,
        annualIncomeRange,
    } = body;

    for (const field of REQUIRED_FIELDS) {
        if (!body[field]) {
            return { error: "All employment fields are required" };
        }
    }

    const email = String(workEmail).trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
        return { error: "workEmail must be a valid email address" };
    }

    const phone = String(workPhone).replace(/\s/g, "");
    if (!PHONE_REGEX.test(phone)) {
        return { error: "workPhone must be a 10-digit number" };
    }

    return {
        data: {
            companyName: String(companyName).trim(),
            jobTitle: String(jobTitle).trim(),
            employeeId: String(employeeId).trim(),
            workEmail: email,
            workPhone: phone,
            employmentType: String(employmentType).trim(),
            annualIncomeRange: String(annualIncomeRange).trim(),
        },
    };
};

// Shapes a DB record into the response payload (no internal/mongo fields leaked).
const toEmploymentResponse = (record) => ({
    id: record._id,
    companyName: record.companyName,
    jobTitle: record.jobTitle,
    employeeId: record.employeeId,
    workEmail: record.workEmail,
    workPhone: record.workPhone,
    employmentType: record.employmentType,
    annualIncomeRange: record.annualIncomeRange,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
});

/**
 * POST /api/employment
 * Fields: companyName, jobTitle, employeeId, workEmail, workPhone, employmentType, annualIncomeRange
 *
 * Auth   : requireAuth (req.userId)
 * Consent: requireConsent("employment_information") middleware
 * SECURITY: employment details are never logged, only a generic success message is.
 */
const submitEmployment = async (req, res) => {
    try {
        const { error, data } = validateEmploymentPayload(req.body || {});
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const record = await Employment.create({
            userId: req.userId,
            ...data,
        });

        return res.status(201).json({
            success: true,
            message: "Employment information submitted successfully",
            employment: {
                id: record._id,
                status: "submitted",
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to submit employment information",
            err: error,
        });
    }
};

/**
 * GET /api/employment
 * Returns the logged-in user's own employment record.
 *
 * Auth   : requireAuth (req.userId)
 * Consent: not required for a read of one's own data.
 */
const getEmployment = async (req, res) => {
    try {
        const record = await Employment.findOne({ userId: req.userId });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Employment information not found",
            });
        }

        return res.status(200).json({
            success: true,
            employment: toEmploymentResponse(record),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch employment information",
            err: error,
        });
    }
};

/**
 * PUT /api/employment
 * Updates the logged-in user's own employment record.
 *
 * Auth   : requireAuth (req.userId)
 * Consent: requireConsent("employment_information") middleware
 * SECURITY: employment details are never logged, only a generic success message is.
 */
const updateEmployment = async (req, res) => {
    try {
        const { error, data } = validateEmploymentPayload(req.body || {});
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const record = await Employment.findOneAndUpdate(
            { userId: req.userId },
            { $set: data },
            { new: true, runValidators: true }
        );

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Employment information not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Employment information updated successfully",
            employment: toEmploymentResponse(record),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update employment information",
            err: error,
        });
    }
};

/**
 * DELETE /api/employment
 * Deletes the logged-in user's own employment record.
 *
 * Auth   : requireAuth (req.userId)
 * Consent: not required to withdraw/delete one's own data.
 */
const deleteEmployment = async (req, res) => {
    try {
        const record = await Employment.findOneAndDelete({ userId: req.userId });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Employment information not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Employment information deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete employment information",
            err: error,
        });
    }
};

module.exports = {
    submitEmployment,
    getEmployment,
    updateEmployment,
    deleteEmployment,
};
