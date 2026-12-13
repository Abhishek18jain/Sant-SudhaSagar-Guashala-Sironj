import { Router } from 'express';
import { getPublicBootstrap, getSettings, updateSettings } from '../controllers/settingsController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', getSettings);
router.get('/bootstrap', getPublicBootstrap);
router.put('/', requireAuth, updateSettings);

export default router;
