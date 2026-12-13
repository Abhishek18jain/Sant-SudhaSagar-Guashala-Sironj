import { Router } from 'express';
import { getContentSection, listAllContent, updateContentSection } from '../controllers/contentController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', listAllContent);
router.get('/:key', getContentSection);
router.put('/:key', requireAuth, updateContentSection);

export default router;
