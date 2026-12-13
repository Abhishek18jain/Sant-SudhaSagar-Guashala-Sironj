import type { Request, Response } from 'express';
import { changePasswordSchema, loginSchema, profileSchema } from '@jeevdaya/shared';
import { env } from '../config/env.js';
import { getClearSessionCookieOptions, SESSION_COOKIE_NAME } from '../config/cors.js';
import { Admin, hashPassword } from '../models/Admin.js';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/response.js';
import { logActivity } from '../utils/activity.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

function formatAdmin(admin: {
  _id: unknown;
  username: string;
  displayName: string;
  email: string;
  lastLoginAt: Date | null;
}) {
  return {
    _id: String(admin._id),
    username: admin.username,
    displayName: admin.displayName,
    email: admin.email,
    lastLoginAt: admin.lastLoginAt ? admin.lastLoginAt.toISOString() : null,
  };
}

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = loginSchema.parse(req.body);
  const normalized = username.toLowerCase();

  const admin = await Admin.findOne({ username: normalized }).select('+passwordHash');
  if (!admin) {
    throw AppError.unauthorized('Invalid username or password');
  }

  if (admin.lockUntil && admin.lockUntil.getTime() > Date.now()) {
    throw AppError.tooManyRequests('Account temporarily locked due to repeated failed attempts. Try again later.');
  }

  const valid = await admin.comparePassword(password);
  if (!valid) {
    admin.failedLoginAttempts = (admin.failedLoginAttempts ?? 0) + 1;
    if (admin.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      admin.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await admin.save();
    throw AppError.unauthorized('Invalid username or password');
  }

  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  admin.lastLoginAt = new Date();
  await admin.save();

  await new Promise<void>((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.adminId = String(admin._id);
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });

  await logActivity('login', 'admin', `Admin signed in (${admin.username})`, String(admin._id));
  return sendOk(res, formatAdmin(admin));
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await new Promise<void>((resolve) => {
    req.session.destroy(() => resolve());
  });
  res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions(env.COOKIE_SECURE));
  return sendOk(res, { loggedOut: true });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const admin = await Admin.findById(req.admin!.id);
  if (!admin) throw AppError.unauthorized();
  return sendOk(res, formatAdmin(admin));
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { displayName, email } = profileSchema.parse(req.body);
  const admin = await Admin.findByIdAndUpdate(
    req.admin!.id,
    { displayName, email },
    { new: true },
  );
  if (!admin) throw AppError.notFound('Admin profile not found');
  await logActivity('update', 'admin', `Updated admin profile (${displayName})`, req.admin!.id);
  return sendOk(res, formatAdmin(admin));
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
  const admin = await Admin.findById(req.admin!.id).select('+passwordHash');
  if (!admin) throw AppError.unauthorized();

  const matches = await admin.comparePassword(currentPassword);
  if (!matches) {
    throw AppError.badRequest('Current password is incorrect', [{ path: 'currentPassword', message: 'invalid' }]);
  }

  admin.passwordHash = await hashPassword(newPassword);
  await admin.save();
  await logActivity('password', 'admin', 'Admin password changed', req.admin!.id);
  return sendOk(res, { updated: true });
});
