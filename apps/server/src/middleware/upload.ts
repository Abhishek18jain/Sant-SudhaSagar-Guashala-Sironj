import multer from 'multer';
import { AppError } from '../utils/appError.js';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB per image
    files: 20,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      cb(AppError.badRequest('Only JPEG, PNG, WebP, and AVIF images are allowed', undefined, 'INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});
