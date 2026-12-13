import { Router } from 'express';
import { uploadSingleMedia } from '../controllers/mediaController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { imageUpload } from '../middleware/upload.js';

const router = Router();
router.post('/upload', requireAuth, imageUpload.single('image'), uploadSingleMedia);
export default router;
