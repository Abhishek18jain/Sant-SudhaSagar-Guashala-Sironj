import type { Request, Response } from 'express';
import { CONTENT_KEYS, contentSchemas, type ContentKey } from '@jeevdaya/shared';
import { Content } from '../models/Content.js';
import { DEFAULT_CONTENT } from '../services/seedData.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/response.js';
import { logActivity } from '../utils/activity.js';
import { invalidateKnowledgeCache } from '../services/chat/knowledgeService.js';

function assertContentKey(raw: unknown): ContentKey {
  if (typeof raw === 'string' && (CONTENT_KEYS as readonly string[]).includes(raw)) {
    return raw as ContentKey;
  }
  throw AppError.badRequest(`Unknown content section "${String(raw)}"`);
}

export async function getContentByKey<K extends ContentKey>(key: K) {
  const doc = await Content.findOne({ key }).lean();
  return (doc?.data ?? DEFAULT_CONTENT[key]) as (typeof DEFAULT_CONTENT)[K];
}

export const getContentSection = asyncHandler(async (req: Request, res: Response) => {
  const key = assertContentKey(req.params.key);
  const data = await getContentByKey(key);
  return sendOk(res, { key, data });
});

export const listAllContent = asyncHandler(async (_req: Request, res: Response) => {
  const docs = await Content.find().lean();
  const byKey = new Map(docs.map((d) => [d.key, d.data]));
  const result = Object.fromEntries(
    CONTENT_KEYS.map((k) => [k, byKey.get(k) ?? DEFAULT_CONTENT[k]]),
  );
  return sendOk(res, result);
});

export const updateContentSection = asyncHandler(async (req: Request, res: Response) => {
  const key = assertContentKey(req.params.key);
  const schema = contentSchemas[key];
  const validated = schema.parse(req.body);

  const doc = await Content.findOneAndUpdate(
    { key },
    { key, data: validated, updatedBy: req.admin!.id },
    { upsert: true, new: true },
  ).lean();

  invalidateKnowledgeCache();
  await logActivity('update', 'content', `Updated "${key}" content section`, req.admin!.id);
  return sendOk(res, { key, data: doc?.data ?? validated });
});
