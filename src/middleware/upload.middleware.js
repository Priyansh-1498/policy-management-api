const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.resolve(process.env.UPLOAD_DIR || "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const maxBytes = Number(process.env.MAX_FILE_SIZE_MB || 20) * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  }
});
function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (![".xlsx", ".xls", ".csv"].includes(ext)) {
    return cb(new Error("Only .xlsx, .xls, and .csv files are supported."));
  }
  cb(null, true);
}
module.exports = multer({ storage, fileFilter, limits: { fileSize: maxBytes } });
