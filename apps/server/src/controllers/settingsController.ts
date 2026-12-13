import type { Request, Response } from 'express';
import { settingsSchema } from '@jeevdaya/shared';
import { Settings } from '../models/Settings.js';
import { DEFAULT_SETTINGS } from '../services/seedData.js';
import { getContentByKey } from './contentController.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/response.js';
import { logActivity } from '../utils/activity.js';
import { invalidateKnowledgeCache } from '../services/chat/knowledgeService.js';

export async function loadSettings() {
  const doc = await Settings.findOne({ key: 'site' }).lean();
  if (!doc) return DEFAULT_SETTINGS;
  return {
    siteName: doc.siteName,
    tagline: doc.tagline,
    defaultLanguage: doc.defaultLanguage,
    metaDescription: doc.metaDescription,
    ogImage: doc.ogImage,
  };
}

export const getSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await loadSettings();
  return sendOk(res, settings);
});

/** Bundled public site bootstrap (settings + contact + social) so header/footer load in 1 call */
export const getPublicBootstrap = asyncHandler(async (_req: Request, res: Response) => {
  const [settings, contact, social] = await Promise.all([
    loadSettings(),
    getContentByKey('contact'),
    getContentByKey('social'),
  ]);
  return sendOk(res, { settings, contact, social });
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  const data = settingsSchema.parse(req.body);
  const updated = await Settings.findOneAndUpdate(
    { key: 'site' },
    { key: 'site', ...data },
    { upsert: true, new: true },
  ).lean();

  invalidateKnowledgeCache();
  await logActivity('update', 'settings', 'Updated website settings', req.admin!.id);
  return sendOk(res, {
    siteName: updated?.siteName ?? data.siteName,
    tagline: updated?.tagline ?? data.tagline,
    defaultLanguage: updated?.defaultLanguage ?? data.defaultLanguage,
    metaDescription: updated?.metaDescription ?? data.metaDescription,
    ogImage: updated?.ogImage ?? data.ogImage,
  });
});
