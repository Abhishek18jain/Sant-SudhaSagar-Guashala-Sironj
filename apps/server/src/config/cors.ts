import type { CorsOptions } from 'cors';
import type { CookieOptions } from 'express';
import type { CookieOptions as SessionCookieOptions } from 'express-session';

export const PRODUCTION_FRONTEND_ORIGIN = 'https://sant-sudha-sagar-guashala-sironj.vercel.app';

export const DEV_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
] as const;

export const SESSION_COOKIE_NAME = 'jeevdaya.sid';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * Normalizes a configured CORS origin (trims, removes trailing slashes/paths, rejects wildcards).
 * Returning null guarantees "*" is never admitted alongside credentialed requests.
 */
export function normalizeOrigin(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '*') return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export interface BuildAllowedOriginsInput {
  nodeEnv: 'development' | 'test' | 'production';
  clientUrl?: string;
  frontendUrl?: string;
  publicSiteUrl?: string;
}

export function buildAllowedOrigins(input: BuildAllowedOriginsInput): Set<string> {
  const allowed = new Set<string>([PRODUCTION_FRONTEND_ORIGIN]);

  const envOriginLists = [input.clientUrl, input.frontendUrl, input.publicSiteUrl];
  for (const list of envOriginLists) {
    if (!list) continue;
    for (const candidate of list.split(',')) {
      const normalized = normalizeOrigin(candidate);
      if (normalized) allowed.add(normalized);
    }
  }

  if (input.nodeEnv !== 'production') {
    for (const devOrigin of DEV_ALLOWED_ORIGINS) {
      allowed.add(devOrigin);
    }
  }

  return allowed;
}

export function createCorsOptions(allowedOrigins: Set<string>): CorsOptions {
  return {
    origin: (origin, cb) => {
      // Allow non-browser / same-origin / server-to-server / health-check requests with no Origin header
      if (!origin) return cb(null, true);
      const normalized = normalizeOrigin(origin);
      if (normalized && allowedOrigins.has(normalized)) {
        return cb(null, true);
      }
      return cb(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    optionsSuccessStatus: 204,
    maxAge: 600,
  };
}

export function getSessionCookieOptions(isSecure: boolean): SessionCookieOptions {
  return {
    httpOnly: true,
    path: '/',
    sameSite: isSecure ? 'none' : 'lax',
    secure: isSecure,
    ...(isSecure ? { partitioned: true } : {}),
    maxAge: SESSION_TTL_MS,
  };
}

export function getClearSessionCookieOptions(isSecure: boolean): CookieOptions {
  return {
    httpOnly: true,
    path: '/',
    sameSite: isSecure ? 'none' : 'lax',
    secure: isSecure,
    ...(isSecure ? { partitioned: true } : {}),
  };
}
