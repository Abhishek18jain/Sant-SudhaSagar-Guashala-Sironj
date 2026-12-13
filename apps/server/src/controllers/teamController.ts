import type { Request, Response } from 'express';
import { teamMemberInputSchema } from '@jeevdaya/shared';
import { TeamMember } from '../models/TeamMember.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/response.js';
import { deleteManagedAsset } from '../services/mediaService.js';
import { logActivity } from '../utils/activity.js';
import { invalidateKnowledgeCache } from '../services/chat/knowledgeService.js';

export const listPublicTeam = asyncHandler(async (_req: Request, res: Response) => {
  const members = await TeamMember.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean();
  return sendOk(res, members);
});

export const listAdminTeam = asyncHandler(async (_req: Request, res: Response) => {
  const members = await TeamMember.find().sort({ order: 1, createdAt: 1 }).lean();
  return sendOk(res, members);
});

export const createTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const data = teamMemberInputSchema.parse(req.body);
  const member = await TeamMember.create(data);
  invalidateKnowledgeCache();
  await logActivity('create', 'team', member.name.hi || member.name.en, req.admin!.id);
  return sendOk(res, member, 201);
});

export const updateTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const existing = await TeamMember.findById(req.params.id);
  if (!existing) throw AppError.notFound('Team member not found');

  const data = teamMemberInputSchema.parse(req.body);
  if (existing.photo?.managed && existing.photo.publicId && existing.photo.publicId !== data.photo?.publicId) {
    await deleteManagedAsset(existing.photo);
  }

  existing.name = data.name;
  existing.designation = data.designation;
  existing.photo = data.photo;
  existing.photoPosition = data.photoPosition;
  existing.order = data.order;
  existing.active = data.active;
  await existing.save();
  invalidateKnowledgeCache();

  await logActivity('update', 'team', existing.name.hi || existing.name.en, req.admin!.id);
  return sendOk(res, existing);
});

export const deleteTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const member = await TeamMember.findByIdAndDelete(req.params.id);
  if (!member) throw AppError.notFound('Team member not found');
  await deleteManagedAsset(member.photo);
  invalidateKnowledgeCache();
  await logActivity('delete', 'team', member.name.hi || member.name.en, req.admin!.id);
  return sendOk(res, { deleted: true, id: String(member._id) });
});
