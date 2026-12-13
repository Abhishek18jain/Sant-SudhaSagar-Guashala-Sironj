import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { contactInputSchema, listQuerySchema } from '@jeevdaya/shared';
import { ContactMessage } from '../models/ContactMessage.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildMeta, sendOk } from '../utils/response.js';
import { logActivity } from '../utils/activity.js';

const MIN_HUMAN_SUBMIT_MS = 1500;

function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(`${env.IP_HASH_SALT}:${ip}`).digest('hex').slice(0, 24);
}

export const submitContact = asyncHandler(async (req: Request, res: Response) => {
  const data = contactInputSchema.parse(req.body);

  // Bot timing check (only if client sent startedAt and not in test environment)
  if (env.NODE_ENV !== 'test' && data.startedAt && Date.now() - data.startedAt < MIN_HUMAN_SUBMIT_MS) {
    throw AppError.badRequest('Submission rejected by spam protection', undefined, 'SPAM_DETECTED');
  }

  const doc = await ContactMessage.create({
    name: data.name,
    phone: data.phone,
    email: data.email,
    subject: data.subject,
    message: data.message,
    read: false,
    ipHash: hashIp(req.ip ?? 'unknown'),
  });

  return sendOk(res, { _id: String(doc._id), received: true }, 201);
});

export const listContactMessages = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = listQuerySchema.parse(req.query);
  const filter: Record<string, unknown> = {};
  if (req.query.read === 'true') filter.read = true;
  if (req.query.read === 'false') filter.read = false;

  const [items, total] = await Promise.all([
    ContactMessage.find(filter)
      .sort({ read: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ContactMessage.countDocuments(filter),
  ]);

  return sendOk(res, items, 200, buildMeta(page, limit, total));
});

export const markContactRead = asyncHandler(async (req: Request, res: Response) => {
  const read = typeof req.body?.read === 'boolean' ? req.body.read : true;
  const updated = await ContactMessage.findByIdAndUpdate(req.params.id, { read }, { new: true }).lean();
  if (!updated) throw AppError.notFound('Inquiry not found');
  await logActivity('update', 'message', `Marked inquiry from ${updated.name} as ${read ? 'read' : 'unread'}`, req.admin!.id);
  return sendOk(res, updated);
});

export const deleteContactMessage = asyncHandler(async (req: Request, res: Response) => {
  const removed = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!removed) throw AppError.notFound('Inquiry not found');
  await logActivity('delete', 'message', `Deleted inquiry from ${removed.name}`, req.admin!.id);
  return sendOk(res, { deleted: true, id: String(removed._id) });
});
