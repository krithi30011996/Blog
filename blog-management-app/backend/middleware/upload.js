const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

// Ensure uploads directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    cb(null, `blog-${uniqueSuffix}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const isValidMime = ALLOWED_MIME_TYPES.has(file.mimetype);
  const isValidExt = ALLOWED_EXTENSIONS.has(ext);

  if (!isValidMime || !isValidExt) {
    const error = new Error(
      'Invalid image format. Only JPG, JPEG, PNG, and WEBP files are allowed.'
    );
    error.statusCode = 400;
    return cb(error, false);
  }

  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

/**
 * Safely deletes an uploaded image file from backend/uploads/.
 * Accepts a stored DB path like "/uploads/filename.jpg" or a bare filename.
 */
async function deleteUploadedFile(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return;

  const filename = path.basename(imagePath);
  if (!filename || filename === '.' || filename === '..') return;

  const fullPath = path.join(UPLOAD_DIR, filename);

  // Prevent path traversal outside UPLOAD_DIR
  if (!fullPath.startsWith(UPLOAD_DIR)) return;

  try {
    await fs.promises.unlink(fullPath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`Failed to delete image file "${fullPath}":`, err.message);
    }
  }
}

module.exports = {
  upload,
  deleteUploadedFile,
  UPLOAD_DIR,
  MAX_FILE_SIZE_BYTES,
};
