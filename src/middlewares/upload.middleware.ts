import multer from "multer";
import os from "node:os";

const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "video/webm",
    "video/quicktime",
]);

export const uploadMedia = multer({
    dest: os.tmpdir(),
    limits: {
        fileSize: 100 * 1024 * 1024, // 100 MB per file
        files: 10,
    },
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Unsupported file type: ${file.mimetype}`));
        }
    },
});
