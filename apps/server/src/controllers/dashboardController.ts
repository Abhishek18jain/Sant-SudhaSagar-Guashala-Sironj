import type { Request, Response } from 'express';
import { Post } from '../models/Post.js';
import { GalleryImage } from '../models/GalleryImage.js';
import { TeamMember } from '../models/TeamMember.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/response.js';

export const getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const [
    posts,
    publishedPosts,
    draftPosts,
    gallery,
    team,
    messages,
    unreadMessages,
    recentActivity,
  ] = await Promise.all([
    Post.countDocuments(),
    Post.countDocuments({ status: 'published' }),
    Post.countDocuments({ status: 'draft' }),
    GalleryImage.countDocuments(),
    TeamMember.countDocuments(),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ read: false }),
    ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
  ]);

  return sendOk(res, {
    counts: {
      posts,
      publishedPosts,
      draftPosts,
      gallery,
      team,
      messages,
      unreadMessages,
    },
    recentActivity: recentActivity.map((a) => ({
      _id: String(a._id),
      action: a.action,
      entity: a.entity,
      label: a.label,
      createdAt: a.createdAt.toISOString(),
    })),
  });
});
