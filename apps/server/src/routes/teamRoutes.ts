import { Router } from 'express';
import {
  createTeamMember,
  deleteTeamMember,
  listAdminTeam,
  listPublicTeam,
  updateTeamMember,
} from '../controllers/teamController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', listPublicTeam);
router.get('/admin/list', requireAuth, listAdminTeam);
router.post('/', requireAuth, createTeamMember);
router.put('/:id', requireAuth, updateTeamMember);
router.delete('/:id', requireAuth, deleteTeamMember);

export default router;
