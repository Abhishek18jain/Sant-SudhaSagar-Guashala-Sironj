import type { NextFunction, Request, Response } from 'express';
import { Admin } from '../models/Admin.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const requireAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const adminId = req.session?.adminId;
  if (!adminId) {
    throw AppError.unauthorized('Admin authentication required');
  }

  const admin = await Admin.findById(adminId).lean();
  if (!admin) {
    req.session.destroy(() => {});
    throw AppError.unauthorized('Session is no longer valid');
  }

  req.admin = {
    id: String(admin._id),
    username: admin.username,
    displayName: admin.displayName,
    email: admin.email,
  };
  next();
});
