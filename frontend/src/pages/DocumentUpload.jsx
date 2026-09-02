import { useEffect, useRef, useState } from "react";
import { listDocuments, uploadDocument as uploadDocumentApi, deleteDocument } from "../lib/api";

const DOCUMENT_TYPES = [
    "Aadhaar Demo",
    "PAN Demo",
    "Driving Licence Demo",
    "Passport Demo",
    "Address Proof Demo",
];

const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const ACCEPTED_EXT = [".pdf", ".jpg", ".jpeg", ".png"];
const MAX_SIZE_MB = 5;

const fieldClass = (hasError) =>
    [
        "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400",
        "shadow-sm outline-none transition focus:ring-2",
        hasError
            ? "border-red-400 focus:border-red-500 focus:ring-red-100"
            : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100",
    ].join(" ");

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";
const errorClass = "mt-1 min-h-[18px] text-xs font-medium text-red-600";

const DocumentUpload = () => {
    const formRef = useRef(null);
    const fileInputRef = useRef(null);
    const [documentType, setDocumentType] = useState("");
    const [file, setFile] = useState(null);
    const [consent, setConsent] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [banner, setBanner] = useState(null);

    const [documents, setDocuments] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [deletingId, setDeletingId] = useState(null);

    const loadDocuments = () => {
        setLoadingList(true);
        listDocuments()
            .then((res) => setDocuments(res.documents || []))
            .catch((error) => setBanner({ type: "error", text: error.message }))
            .finally(() => setLoadingList(false));
    };

    useEffect(loadDocuments, []);

    const validateFile = (selected) => {
        if (!selected) return "Please select a file to upload";
        const name = selected.name.toLowerCase();
        const hasValidExt = ACCEPTED_EXT.some((ext) => name.endsWith(ext));
        const hasValidType = selected.type === "" || ACCEPTED_TYPES.includes(selected.type);
        if (!hasValidExt || !hasValidType) {
            return "Only PDF, JPG, and PNG files are allowed";
        }
        if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
            return `File must be ${MAX_SIZE_MB} MB or smaller`;
        }
        return "";
    };

    const validate = () => {
        const next = {};
        if (!documentType) next.documentType = "Please select a document type";
        const fileError = validateFile(file);
        if (fileError) next.file = fileError;
        if (!consent) next.consent = "You must provide consent to continue";
        return next;
    };

    const handleFileChange = (e) => {
        const selected = e.target.files?.[0] || null;
        setFile(selected);
        if (submitted) {
            setErrors((prev) => ({ ...prev, file: validateFile(selected) || undefined }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitted(true);
        setBanner(null);
        const next = validate();
        setErrors(next);
        if (Object.keys(next).length > 0) return;

        setUploading(true);
        try {
            // The identity_document_processing ConsentRecord for this upload is
            // created server-side by the upload controller (the canonical flow).
            // The form's checkbox is sent as `consent` and satisfies the
            // requireConsent gate — no separate SDK grant call, which would
            // otherwise produce a second, duplicate ConsentRecord per upload.
            const formData = new FormData();
            formData.append("documentType", documentType);
            formData.append("file", file);
            formData.append("consent", "true");
            const res = await uploadDocumentApi(formData);
            setBanner({ type: "success", text: res.message });
            setDocumentType("");
            setFile(null);
            setConsent(false);
            setSubmitted(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
            loadDocuments();
        } catch (error) {
            setBanner({ type: "error", text: error.message });
        } finally {
            setUploading(false);
        }
    };

   const onDelete = async (id) => {
        setDeletingId(id);
    setBanner(null);

    try {
        const res = await deleteDocument(id);
        setBanner({
            type: "success",
            text: res.message,
        });

        setDocuments((prev) =>
            prev.filter((d) => String(d.id) !== String(id))
        );
    } catch (error) {
              setBanner({
            type: "error",
            text: error.message,
        });
    } finally {
        setDeletingId(null);
    }
};

    return (
        <div className="min-h-screen w-full bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">

                {/* Header */}
                <div className="text-center">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                        Documents
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Upload identity documents for verification. Accepted formats: PDF, JPG, PNG.
                    </p>
                </div>

                {banner && (
                    <div
                        className={`rounded-md px-3 py-2 text-sm ${
                            banner.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                        }`}
                    >
                        {banner.text}
                    </div>
                )}

                {/* Upload card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <form
                        ref={formRef}
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-4"
                        data-consent-form="true"
                        data-consent-purpose="identity_document_processing"
                        data-consent-app-id="consent-test-app"
                        data-personal-data="documentType,file"
                        data-data-category="Identity Data,Government ID Data"
                    >

                        {/* Document Type */}
                        <div>
                            <label htmlFor="documentType" className={labelClass}>Document type</label>
                            <select
                                id="documentType"
                                value={documentType}
                                onChange={(e) => {
                                    setDocumentType(e.target.value);
                                    if (submitted) {
                                        setErrors((prev) => ({
                                            ...prev,
                                            documentType: e.target.value ? undefined : "Please select a document type",
                                        }));
                                    }
                                }}
                                aria-invalid={errors.documentType ? "true" : "false"}
                                className={fieldClass(errors.documentType)}
                            >
                                <option value="">Select a document type</option>
                                {DOCUMENT_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                            <p className={errorClass}>{errors.documentType}</p>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label htmlFor="file" className={labelClass}>Document file</label>
                            <input
                                ref={fileInputRef}
                                type="file"
                                id="file"
                                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                                onChange={handleFileChange}
                                aria-invalid={errors.file ? "true" : "false"}
                                className={`${fieldClass(errors.file)} cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100`}
                            />
                            <p className="mt-1 text-xs text-slate-400">
                                PDF, JPG, or PNG · up to {MAX_SIZE_MB} MB
                            </p>
                            <p className={errorClass}>{errors.file}</p>
                        </div>

                        {/* Consent */}
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                            <div className="flex items-start gap-3">
                                <input
                                    type="checkbox"
                                    id="consent"
                                    checked={consent}
                                    onChange={(e) => {
                                        setConsent(e.target.checked);
                                        if (submitted) {
                                            setErrors((prev) => ({
                                                ...prev,
                                                consent: e.target.checked ? undefined : "You must provide consent to continue",
                                            }));
                                        }
                                    }}
                                    aria-invalid={errors.consent ? "true" : "false"}
                                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 accent-emerald-600 focus:ring-2 focus:ring-emerald-500"
                                />
                                <label htmlFor="consent" className="text-xs leading-5 text-slate-600">
                                    I consent to the processing of my uploaded document for the purpose of{" "}
                                    <span className="font-medium text-slate-800">identity_document_processing</span>,
                                    including verification and secure storage.
                                </label>
                            </div>
                            <p className="mt-1 min-h-[16px] text-xs font-medium text-red-600">
                                {errors.consent}
                            </p>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={uploading}
                            className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {uploading ? "Uploading…" : "Upload Document"}
                        </button>
                    </form>
                </div>

                {/* Document list */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h2 className="text-base font-semibold tracking-tight text-slate-900">Your Documents</h2>

                    {loadingList ? (
                        <p className="mt-4 text-sm text-slate-500">Loading…</p>
                    ) : documents.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">No documents uploaded yet.</p>
                    ) : (
                        <ul className="mt-4 divide-y divide-slate-200">
                            {documents.map((doc) => (
                                <li key={doc.id} className="flex items-center justify-between gap-4 py-3">
                                    <div className="min-w-0">
                                        <a
                                            href={doc.fileUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="truncate text-sm font-medium text-emerald-700 hover:underline"
                                        >
                                            {doc.fileName}
                                        </a>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {doc.documentType} · {(doc.fileSize / 1024).toFixed(0)} KB
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={deletingId === doc.id}
                                        onClick={() => onDelete(doc.id)}
                                        className="shrink-0 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                                    >
                                        {deletingId === doc.id ? "Deleting…" : "Delete"}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DocumentUpload;
