import 'dotenv/config';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';
import { normalizeOrigin, PRODUCTION_FRONTEND_ORIGIN } from './cors.js';

// Also load monorepo root .env if running inside apps/server
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CLIENT_URL: z.string().default('https://sant-sudha-sagar-guashala-sironj.vercel.app/'),
  FRONTEND_URL: z.string().optional().default(''),
  PUBLIC_SITE_URL: z.string().optional().default('https://sant-sudha-sagar-guashala-sironj.vercel.app/'),
  MONGODB_URI: z.string().default(''),
  LEGACY_MONGODB_URI: z.string().optional().default(''),
  SESSION_SECRET: z
    .string()
    .min(16, 'SESSION_SECRET must be at least 16 characters')
    .default('dev-only-session-secret-change-me-in-production-32chars'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => {
      if (v === undefined || v.trim() === '') return undefined;
      return v.trim().toLowerCase() === 'true';
    }),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  CLOUDINARY_FOLDER_PREFIX: z.string().optional().default('gaushala'),
  IP_HASH_SALT: z.string().default('dev-ip-salt-change-in-production'),

  // Gaushala Seva Assistant (Hybrid AI Chatbot)
  CHATBOT_ENABLED: z
    .string()
    .optional()
    .default('true')
    .transform((v) => v.toLowerCase() !== 'false'),
  AI_PROVIDER: z.enum(['gemini', 'none']).default('gemini'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-2.5-flash'),
  AI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60_000).default(12_000),
  AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().min(64).max(2048).default(512),
  CHAT_FAQ_THRESHOLD: z.coerce.number().min(0.3).max(1).default(0.68),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const rawEnv = parsed.data;

function resolvePublicSiteUrl(): string {
  const explicit = rawEnv.PUBLIC_SITE_URL.trim().replace(/\/+$/, '');
  if (explicit) return explicit;
  if (rawEnv.NODE_ENV === 'production') {
    const candidates = [...rawEnv.CLIENT_URL.split(','), ...rawEnv.FRONTEND_URL.split(',')];
    for (const candidate of candidates) {
      const origin = normalizeOrigin(candidate);
      if (origin && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return origin;
      }
    }
    return PRODUCTION_FRONTEND_ORIGIN;
  }
  return 'https://sant-sudha-sagar-guashala-sironj.vercel.app/';
}

export const env = {
  ...rawEnv,
  // Default to secure cross-site cookies in production behind HTTPS if COOKIE_SECURE is omitted
  COOKIE_SECURE: rawEnv.COOKIE_SECURE ?? (rawEnv.NODE_ENV === 'production'),
  PUBLIC_SITE_URL: resolvePublicSiteUrl(),
};

if (env.NODE_ENV === 'production') {
  if (env.SESSION_SECRET.startsWith('dev-only-') || env.SESSION_SECRET.length < 32) {
    throw new Error('In production, SESSION_SECRET must be a strong random secret (>=32 chars)');
  }
  if (!env.MONGODB_URI || env.MONGODB_URI.includes('127.0.0.1')) {
    throw new Error('In production, MONGODB_URI must point to MongoDB Atlas');
  }
}

export const hasCloudinary =
  Boolean(env.CLOUDINARY_CLOUD_NAME) &&
  Boolean(env.CLOUDINARY_API_KEY) &&
  Boolean(env.CLOUDINARY_API_SECRET);

export const hasAiProvider =
  env.AI_PROVIDER === 'gemini' && Boolean(env.GEMINI_API_KEY.trim());
