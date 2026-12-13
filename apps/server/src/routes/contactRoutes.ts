import { Router } from 'express';
import {
  deleteContactMessage,
  listContactMessages,
  markContactRead,
  submitContact,
} from '../controllers/contactController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { contactLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/', contactLimiter, submitContact);
router.get('/', requireAuth, listContactMessages);
router.patch('/:id/read', requireAuth, markContactRead);
router.delete('/:id', requireAuth, deleteContactMessage);

export default router;
