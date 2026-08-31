// Canonical registry of every consent purpose the backend's requireConsent()
// middleware enforces (mirrors backend/routes/*.js exactly — see each
// route's requireConsent("<purpose>") call). Single source of truth used by
// the Consent Settings page, Marketing Preferences, and every consent-form's
// data-consent-purpose / data-data-category attributes.

export const APP_ID = "consent-test-app";

export const CONSENT_PURPOSES = [
    {
        id: "account_creation",
        label: "Account Creation",
        description: "Required to create and maintain your account.",
        dataCategories: ["Identity Data", "Contact Data"],
        source: "Signup Form",
    },
    {
        id: "profile_management",
        label: "Profile Management",
        description: "Store and update your personal profile details.",
        dataCategories: ["Identity Data", "Contact Data"],
        source: "Profile Form",
    },
    {
        id: "kyc_aadhaar_verification",
        label: "Aadhaar Verification",
        description: "Verify your identity using your Aadhaar number.",
        dataCategories: ["Identity Data", "Government ID Data"],
        source: "KYC Aadhaar Form",
    },
    {
        id: "kyc_pan_verification",
        label: "PAN Verification",
        description: "Verify your identity using your PAN number.",
        dataCategories: ["Identity Data", "Government ID Data"],
        source: "KYC PAN Form",
    },
    {
        id: "bank_account_processing",
        label: "Bank Account Processing",
        description: "Store and verify your bank account details.",
        dataCategories: ["Financial Profile Data"],
        source: "Bank Details Form",
    },
    {
        id: "employment_information",
        label: "Employment Information",
        description: "Store your employment and income details.",
        dataCategories: ["Employment Data", "Professional Data", "Financial Profile Data"],
        source: "Employment Form",
    },
    {
        id: "identity_document_processing",
        label: "Identity Document Processing",
        description: "Upload and store identity documents for verification.",
        dataCategories: ["Identity Data", "Government ID Data"],
        source: "Document Upload Form",
    },
    {
        id: "newsletter_marketing",
        label: "Newsletter",
        description: "Receive newsletters and product updates by email.",
        dataCategories: ["Contact Data"],
        source: "Newsletter Form",
    },
    {
        id: "marketing_email",
        label: "Marketing — Email",
        description: "Receive marketing offers by email.",
        dataCategories: ["Contact Data", "Marketing Data"],
        source: "Marketing Preferences",
    },
    {
        id: "marketing_sms",
        label: "Marketing — SMS",
        description: "Receive marketing offers by SMS.",
        dataCategories: ["Contact Data", "Marketing Data"],
        source: "Marketing Preferences",
    },
    {
        id: "marketing_whatsapp",
        label: "Marketing — WhatsApp",
        description: "Receive marketing offers on WhatsApp.",
        dataCategories: ["Contact Data", "Marketing Data"],
        source: "Marketing Preferences",
    },
    {
        id: "marketing_phone",
        label: "Marketing — Phone Calls",
        description: "Receive marketing calls.",
        dataCategories: ["Contact Data", "Marketing Data"],
        source: "Marketing Preferences",
    },
    {
        id: "customer_support",
        label: "Customer Support",
        description: "Process your support tickets and enquiries.",
        dataCategories: ["Identity Data", "Contact Data"],
        source: "Support Ticket Form",
    },
    {
        id: "service_feedback",
        label: "Service Feedback",
        description: "Collect and process your feedback about the service.",
        dataCategories: ["Contact Data", "Feedback Data"],
        source: "Feedback Form",
    },
    {
        id: "contact_enquiry",
        label: "Contact Enquiry",
        description: "Respond to enquiries submitted via the Contact Us form.",
        dataCategories: ["Identity Data", "Contact Data"],
        source: "Contact Form",
    },
    {
        id: "sales_demo_request",
        label: "Sales Demo Request",
        description: "Follow up on requests to schedule a product demo.",
        dataCategories: ["Identity Data", "Contact Data"],
        source: "Request Demo Form",
    },
];

export const getPurpose = (id) => CONSENT_PURPOSES.find((p) => p.id === id) || null;
