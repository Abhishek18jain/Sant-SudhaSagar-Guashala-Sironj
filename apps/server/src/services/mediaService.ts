import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import type { MediaAsset } from '@jeevdaya/shared';
import { cloudinary, hasCloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/appError.js';

const ALLOWED_SNIFFED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export type MediaFolder = 'blogs' | 'gallery' | 'team' | 'content';

export const LOCAL_STORAGE_ROOT = path.resolve(process.cwd(), 'storage/uploads');

async function validateAndNormalizeImage(buffer: Buffer, maxWidth = 1800) {
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_SNIFFED_MIMES.has(detected.mime)) {
    throw AppError.badRequest(
      'Uploaded file is not a valid image (JPEG, PNG, WebP, or AVIF required)',
      undefined,
      'INVALID_IMAGE_SIGNATURE',
    );
  }

  const pipeline = sharp(buffer, { limitInputPixels: 40_000_000 })
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true });

  const isTransparentCandidate = detected.mime === 'image/png' || detected.mime === 'image/webp';
  const outBuffer = isTransparentCandidate
    ? await pipeline.webp({ quality: 84 }).toBuffer()
    : await pipeline.jpeg({ quality: 84, mozjpeg: true }).toBuffer();

  const meta = await sharp(outBuffer).metadata();
  const ext = isTransparentCandidate ? 'webp' : 'jpg';
  return {
    buffer: outBuffer,
    ext,
    width: meta.width ?? 0,
    height: meta.height ?? 0,
  };
}

export async function uploadImageAsset(
  buffer: Buffer,
  folder: MediaFolder,
  alt = { hi: '', en: '' },
): Promise<MediaAsset> {
  const { buffer: optimized, ext, width, height } = await validateAndNormalizeImage(buffer);

  if (hasCloudinary && env.NODE_ENV !== 'test') {
    const cloudFolder = `${env.CLOUDINARY_FOLDER_PREFIX}/${folder}`;
    const result = await new Promise<{ secure_url: string; public_id: string; width: number; height: number }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: cloudFolder,
            resource_type: 'image',
            format: ext,
          },
          (error, res) => {
            if (error || !res) return reject(error ?? new Error('Cloudinary upload failed'));
            resolve({
              secure_url: res.secure_url,
              public_id: res.public_id,
              width: res.width,
              height: res.height,
            });
          },
        );
        stream.end(optimized);
      },
    );

    return {
      url: result.secure_url,
      publicId: result.public_id,
      provider: 'cloudinary',
      width: result.width,
      height: result.height,
      alt,
      managed: true,
    };
  }

  // Local disk fallback for development & testing (served at /media/uploads/...)
  const folderPath = path.join(LOCAL_STORAGE_ROOT, folder);
  await fs.mkdir(folderPath, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const fullPath = path.join(folderPath, filename);
  await fs.writeFile(fullPath, optimized);

  return {
    url: `/media/uploads/${folder}/${filename}`,
    publicId: `${folder}/${filename}`,
    provider: 'local',
    width,
    height,
    alt,
    managed: true,
  };
}

/**
 * Deletes an uploaded asset ONLY if `managed === true`.
 * Legacy Cloudinary assets (migrated with `managed: false`) and static `/media/legacy/` files
 * are NEVER destroyed automatically to guarantee zero accidental data loss.
 */
export async function deleteManagedAsset(asset: MediaAsset | null | undefined): Promise<void> {
  if (!asset || !asset.managed || !asset.publicId) return;

  try {
    if (asset.provider === 'cloudinary' && hasCloudinary) {
      await cloudinary.uploader.destroy(asset.publicId, { resource_type: 'image' });
    } else if (asset.provider === 'local') {
      const target = path.resolve(LOCAL_STORAGE_ROOT, asset.publicId);
      if (target.startsWith(LOCAL_STORAGE_ROOT)) {
        await fs.unlink(target).catch(() => {});
      }
    }
  } catch (err) {
    logger.warn({ err, publicId: asset.publicId }, 'Failed to clean up managed media asset');
  }
}
