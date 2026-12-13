import { Router } from 'express';
import {
  createBlog,
  deleteBlog,
  getAdminBlog,
  getPublicBlogBySlug,
  listAdminBlogs,
  listPublicBlogs,
  updateBlog,
} from '../controllers/blogController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

// Admin routes (must be registered before /:slug)
router.get('/admin/list', requireAuth, listAdminBlogs);
router.get('/admin/:id', requireAuth, getAdminBlog);
router.post('/', requireAuth, createBlog);
router.put('/:id', requireAuth, updateBlog);
router.delete('/:id', requireAuth, deleteBlog);

// Public routes
router.get('/', listPublicBlogs);
router.get('/:slug', getPublicBlogBySlug);

export default router;
