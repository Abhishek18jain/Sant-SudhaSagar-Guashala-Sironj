import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const skipInTest = () => env.NODE_ENV === 'test';

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => env.NODE_ENV === 'test' || req.path === '/health',
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests' } },
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many login attempts, please wait 15 minutes' },
  },
});

export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: skipInTest,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many inquiries submitted, please try again later' },
  },
});

export function createChatLimiter(options?: { limit?: number; windowMs?: number; bypassInTest?: boolean }) {
  const bypass = options?.bypassInTest ?? true;
  return rateLimit({
    windowMs: options?.windowMs ?? 10 * 60 * 1000,
    limit: options?.limit ?? 25,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: bypass ? skipInTest : undefined,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many chat messages in a short time. Please wait a few minutes and try again.',
      },
    },
  });
}

export const chatLimiter = createChatLimiter();
