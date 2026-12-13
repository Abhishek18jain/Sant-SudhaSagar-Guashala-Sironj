import type { Response } from 'express';
import type { PageMeta } from '@jeevdaya/shared';

export function sendOk<T>(res: Response, data: T, status = 200, meta?: PageMeta) {
  return res.status(status).json({
    success: true,
    data,
    ...(meta ? { meta } : {}),
  });
}

export function buildMeta(page: number, limit: number, total: number): PageMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
