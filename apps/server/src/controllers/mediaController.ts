import type { Request, Response } from 'express';
import { AppError } from '../utils/appError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/response.js';
import { uploadImageAsset, type MediaFolder } from '../services/mediaService.js';

const VALID_FOLDERS = new Set<MediaFolder>(['blogs', 'gallery', 'team', 'content']);

export const uploadSingleMedia = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) throw AppError.badRequest('No image file uploaded');

  const rawFolder = typeof req.body.folder === 'string' ? req.body.folder : 'content';
  const folder: MediaFolder = VALID_FOLDERS.has(rawFolder as MediaFolder)
    ? (rawFolder as MediaFolder)
    : 'content';

  const alt = {
    hi: typeof req.body.altHi === 'string' ? req.body.altHi.trim().slice(0, 200) : '',
    en: typeof req.body.altEn === 'string' ? req.body.altEn.trim().slice(0, 200) : '',
  };

  const asset = await uploadImageAsset(file.buffer, folder, alt);
  return sendOk(res, asset, 201);
});
