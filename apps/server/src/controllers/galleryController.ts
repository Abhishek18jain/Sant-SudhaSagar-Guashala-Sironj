import type { Request, Response } from 'express';
import { GALLERY_CATEGORIES, galleryUpdateSchema, listQuerySchema, type GalleryCategory } from '@jeevdaya/shared';
import { GalleryImage } from '../models/GalleryImage.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildMeta, sendOk } from '../utils/response.js';
import { deleteManagedAsset, uploadImageAsset } from '../services/mediaService.js';
import { logActivity } from '../utils/activity.js';
import { invalidateKnowledgeCache } from '../services/chat/knowledgeService.js';

function parseCategory(raw: unknown): GalleryCategory | undefined {
  if (typeof raw === 'string' && (GALLERY_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as GalleryCategory;
  }
  return undefined;
}

export const listGallery = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = listQuerySchema.parse(req.query);
  const category = parseCategory(req.query.category);
  const featured = req.query.featured === 'true' ? true : undefined;

  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (featured !== undefined) filter.featured = featured;

  const [items, total] = await Promise.all([
    GalleryImage.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    GalleryImage.countDocuments(filter),
  ]);

  return sendOk(res, items, 200, buildMeta(page, limit, total));
});

export const uploadGalleryImages = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw AppError.badRequest('Please select at least one image to upload');
  }

  const category = parseCategory(req.body.category) ?? 'shelter';
  const titleHi = typeof req.body.titleHi === 'string' ? req.body.titleHi.trim().slice(0, 150) : '';
  const titleEn = typeof req.body.titleEn === 'string' ? req.body.titleEn.trim().slice(0, 150) : '';
  const descHi = typeof req.body.descriptionHi === 'string' ? req.body.descriptionHi.trim().slice(0, 600) : '';
  const descEn = typeof req.body.descriptionEn === 'string' ? req.body.descriptionEn.trim().slice(0, 600) : '';
  const featured = req.body.featured === 'true' || req.body.featured === true;

  const created = [];
  for (const file of files) {
    const asset = await uploadImageAsset(file.buffer, 'gallery', { hi: titleHi, en: titleEn });
    const doc = await GalleryImage.create({
      image: asset,
      title: { hi: titleHi, en: titleEn },
      description: { hi: descHi, en: descEn },
      category,
      featured,
      order: 0,
    });
    created.push(doc);
  }

  invalidateKnowledgeCache();
  await logActivity('create', 'gallery', `Uploaded ${created.length} gallery image(s)`, req.admin!.id);
  return sendOk(res, created, 201);
});

export const updateGalleryImage = asyncHandler(async (req: Request, res: Response) => {
  const data = galleryUpdateSchema.parse(req.body);
  const updated = await GalleryImage.findByIdAndUpdate(
    req.params.id,
    {
      title: data.title,
      description: data.description,
      category: data.category,
      featured: data.featured,
      order: data.order,
      'image.alt': data.title,
    },
    { new: true },
  );
  if (!updated) throw AppError.notFound('Gallery image not found');
  invalidateKnowledgeCache();
  await logActivity('update', 'gallery', data.title.hi || data.title.en || String(updated._id), req.admin!.id);
  return sendOk(res, updated);
});

export const deleteGalleryImage = asyncHandler(async (req: Request, res: Response) => {
  const image = await GalleryImage.findByIdAndDelete(req.params.id);
  if (!image) throw AppError.notFound('Gallery image not found');
  // Destroys cloud/local file ONLY if managed===true (preserves legacy Cloudinary assets safely)
  await deleteManagedAsset(image.image);
  invalidateKnowledgeCache();
  await logActivity('delete', 'gallery', image.title.hi || image.title.en || String(image._id), req.admin!.id);
  return sendOk(res, { deleted: true, id: String(image._id) });
});
