const multer = require("multer");

// Files are buffered in memory only long enough to stream to Cloudinary;
// nothing is ever written to local disk.
const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const fileFilter = (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return cb(new Error("Only PDF, JPG and PNG files are allowed"));
    }
    return cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

module.exports = upload;
