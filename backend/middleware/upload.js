const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { httpError } = require("../utils/helpers");

const UPLOAD_ROOT = path.join(__dirname, "..", "uploads");
["resumes", "logos"].forEach((dir) => fs.mkdirSync(path.join(UPLOAD_ROOT, dir), { recursive: true }));

const makeStorage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(UPLOAD_ROOT, folder)),
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
      cb(null, unique + path.extname(file.originalname).toLowerCase());
    },
  });

const resumeUpload = multer({
  storage: makeStorage("resumes"),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    const isPdf = file.mimetype === "application/pdf" && path.extname(file.originalname).toLowerCase() === ".pdf";
    isPdf ? cb(null, true) : cb(httpError(400, "Resume must be a PDF file"));
  },
});

const logoUpload = multer({
  storage: makeStorage("logos"),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    const ok = /^image\/(png|jpe?g|webp)$/.test(file.mimetype);
    ok ? cb(null, true) : cb(httpError(400, "Logo must be a PNG, JPG or WEBP image"));
  },
});

// Delete an uploaded file (used when a request fails after the upload finished)
const removeUploaded = (file) => {
  if (file?.path) fs.promises.unlink(file.path).catch(() => {});
};

module.exports = { resumeUpload, logoUpload, removeUploaded, UPLOAD_ROOT };
