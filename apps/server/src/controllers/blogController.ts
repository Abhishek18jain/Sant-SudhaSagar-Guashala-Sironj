import type { Request, Response } from 'express';
import { listQuerySchema, postInputSchema } from '@jeevdaya/shared';
import { Post } from '../models/Post.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildMeta, sendOk } from '../utils/response.js';
import { sanitizeRichHtml, stripHtml } from '../utils/sanitize.js';
import { slugify } from '../utils/slug.js';
import { deleteManagedAsset } from '../services/mediaService.js';
import { logActivity } from '../utils/activity.js';
import { invalidateKnowledgeCache } from '../services/chat/knowledgeService.js';

async function ensureUniqueSlug(desired: string, excludeId?: string): Promise<string> {
  const base = slugify(desired);
  let candidate = base;
  let counter = 2;
  while (true) {
    const existing = await Post.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
      .select('_id')
      .lean();
    if (!existing) return candidate;
    candidate = `${base}-${counter++}`;
  }
}

function deriveExcerpt(explicit: string, htmlContent: string): string {
  if (explicit.trim()) return explicit.trim();
  const plain = stripHtml(htmlContent);
  return plain.length > 220 ? `${plain.slice(0, 217)}...` : plain;
}

export const listPublicBlogs = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, q } = listQuerySchema.parse(req.query);
  const filter: Record<string, unknown> = { status: 'published' };
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ 'title.hi': regex }, { 'title.en': regex }, { 'excerpt.hi': regex }, { 'excerpt.en': regex }];
  }

  const [items, total] = await Promise.all([
    Post.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Post.countDocuments(filter),
  ]);

  return sendOk(res, items, 200, buildMeta(page, limit, total));
});

export const getPublicBlogBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = String(req.params.slug ?? '').trim();
  const post = await Post.findOne({ slug, status: 'published' }).lean();
  if (!post) throw AppError.notFound('Blog post not found');
  return sendOk(res, post);
});

export const listAdminBlogs = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, q } = listQuerySchema.parse(req.query);
  const status = typeof req.query.status === 'string' && ['draft', 'published'].includes(req.query.status)
    ? req.query.status
    : undefined;

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ 'title.hi': regex }, { 'title.en': regex }, { slug: regex }];
  }

  const [items, total] = await Promise.all([
    Post.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Post.countDocuments(filter),
  ]);

  return sendOk(res, items, 200, buildMeta(page, limit, total));
});

export const getAdminBlog = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id).lean();
  if (!post) throw AppError.notFound('Blog post not found');
  return sendOk(res, post);
});

export const createBlog = asyncHandler(async (req: Request, res: Response) => {
  const data = postInputSchema.parse(req.body);
  const content = {
    hi: sanitizeRichHtml(data.content.hi),
    en: sanitizeRichHtml(data.content.en),
  };
  const excerpt = {
    hi: deriveExcerpt(data.excerpt.hi, content.hi),
    en: deriveExcerpt(data.excerpt.en, content.en),
  };
  const slugSource = data.slug || data.title.en || data.title.hi;
  const slug = await ensureUniqueSlug(slugSource);

  const post = await Post.create({
    title: data.title,
    slug,
    excerpt,
    content,
    coverImage: data.coverImage,
    status: data.status,
    seo: data.seo,
    publishedAt: data.status === 'published' ? new Date() : null,
  });

  invalidateKnowledgeCache();
  await logActivity('create', 'post', post.title.hi || post.title.en, req.admin!.id);
  return sendOk(res, post, 201);
});

export const updateBlog = asyncHandler(async (req: Request, res: Response) => {
  const existing = await Post.findById(req.params.id);
  if (!existing) throw AppError.notFound('Blog post not found');

  const data = postInputSchema.parse(req.body);
  const content = {
    hi: sanitizeRichHtml(data.content.hi),
    en: sanitizeRichHtml(data.content.en),
  };
  const excerpt = {
    hi: deriveExcerpt(data.excerpt.hi, content.hi),
    en: deriveExcerpt(data.excerpt.en, content.en),
  };
  const slugSource = data.slug || existing.slug || data.title.en || data.title.hi;
  const slug = await ensureUniqueSlug(slugSource, String(existing._id));

  // Clean up old managed cover image if replaced
  const oldCover = existing.coverImage;
  if (oldCover?.managed && oldCover.publicId && oldCover.publicId !== data.coverImage?.publicId) {
    await deleteManagedAsset(oldCover);
  }

  existing.title = data.title;
  existing.slug = slug;
  existing.excerpt = excerpt;
  existing.content = content;
  existing.coverImage = data.coverImage;
  existing.seo = data.seo;
  if (data.status === 'published' && existing.status !== 'published' && !existing.publishedAt) {
    existing.publishedAt = new Date();
  }
  existing.status = data.status;

  await existing.save();
  invalidateKnowledgeCache();
  await logActivity('update', 'post', existing.title.hi || existing.title.en, req.admin!.id);
  return sendOk(res, existing);
});

export const deleteBlog = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) throw AppError.notFound('Blog post not found');
  await deleteManagedAsset(post.coverImage);
  invalidateKnowledgeCache();
  await logActivity('delete', 'post', post.title.hi || post.title.en, req.admin!.id);
  return sendOk(res, { deleted: true, id: String(post._id) });
});
