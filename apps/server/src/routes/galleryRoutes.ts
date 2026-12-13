import { Router } from 'express';
import {
  deleteGalleryImage,
  listGallery,
  updateGalleryImage,
  uploadGalleryImages,
} from '../controllers/galleryController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { imageUpload } from '../middleware/upload.js';

const router = Router();

router.get('/', listGallery);
router.post('/', requireAuth, imageUpload.array('images', 20), uploadGalleryImages);
router.put('/:id', requireAuth, updateGalleryImage);
router.delete('/:id', requireAuth, deleteGalleryImage);

export default router;
