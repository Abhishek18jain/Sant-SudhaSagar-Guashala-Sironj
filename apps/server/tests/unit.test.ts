import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import {
  changePasswordSchema,
  contactInputSchema,
  contentSchemas,
  pickLang,
  postInputSchema,
  teamMemberInputSchema,
} from '@jeevdaya/shared';
import { createApp } from '../src/app.js';
import {
  buildAllowedOrigins,
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  normalizeOrigin,
  PRODUCTION_FRONTEND_ORIGIN,
} from '../src/config/cors.js';
import { hashPassword } from '../src/models/Admin.js';
import { plainTextToHtml, sanitizeRichHtml, stripHtml } from '../src/utils/sanitize.js';
import { slugify } from '../src/utils/slug.js';
import { deleteManagedAsset, LOCAL_STORAGE_ROOT, uploadImageAsset } from '../src/services/mediaService.js';
import { DEFAULT_CONTENT, DEFAULT_GALLERY_ITEMS, DEFAULT_POSTS, DEFAULT_SETTINGS, DEFAULT_TEAM_MEMBERS } from '../src/services/seedData.js';

describe('Shared Zod Schemas & Seed Data Integrity', () => {
  it('validates every default seeded content section against its strict Zod schema', () => {
    for (const [key, schema] of Object.entries(contentSchemas)) {
      const result = schema.safeParse(DEFAULT_CONTENT[key as keyof typeof contentSchemas]);
      expect(result.success, `content section "${key}" failed validation`).toBe(true);
    }
    expect(DEFAULT_TEAM_MEMBERS).toHaveLength(21);
    for (const member of DEFAULT_TEAM_MEMBERS) {
      expect(teamMemberInputSchema.safeParse({ ...member, active: true }).success).toBe(true);
    }
    expect(DEFAULT_GALLERY_ITEMS.length).toBeGreaterThanOrEqual(16);
    expect(DEFAULT_POSTS.length).toBeGreaterThanOrEqual(2);
    expect(DEFAULT_SETTINGS.defaultLanguage).toBe('hi');
  });

  it('enforces bilingual & security validation rules', () => {
    expect(pickLang({ hi: 'हिन्दी', en: 'English' }, 'hi')).toBe('हिन्दी');
    expect(pickLang({ hi: '', en: 'Fallback' }, 'hi')).toBe('Fallback');

    expect(
      postInputSchema.safeParse({
        title: { hi: '', en: '' },
        slug: '',
        excerpt: { hi: '', en: '' },
        content: { hi: '', en: '' },
        coverImage: null,
        status: 'draft',
        seo: { title: { hi: '', en: '' }, description: { hi: '', en: '' } },
      }).success,
    ).toBe(false);

    // Honeypot must be empty
    expect(
      contactInputSchema.safeParse({
        name: 'Bot',
        phone: '+91 9826000000',
        email: '',
        subject: 'general',
        message: 'A spam message longer than ten characters',
        website: 'http://spam.example',
      }).success,
    ).toBe(false);

    // Password policy: min 12 chars with letters + digits + matching confirm
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'old',
        newPassword: 'short',
        confirmPassword: 'short',
      }).success,
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'old',
        newPassword: 'StrongPassword2026',
        confirmPassword: 'StrongPassword2026',
      }).success,
    ).toBe(true);
  });
});

describe('Security Utilities (Sanitization, Slug, Hashing, Media Pipeline)', () => {
  it('strips XSS scripts & event handlers while preserving editorial markup', () => {
    const clean = sanitizeRichHtml(
      '<h2>शीर्षक</h2><p>सेवा <strong>विवरण</strong></p><script>alert(1)</script><img src=x onerror=alert(1)>',
    );
    expect(clean).toContain('<h2>शीर्षक</h2>');
    expect(clean).toContain('<strong>विवरण</strong>');
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onerror');
    expect(stripHtml(clean)).toBe('शीर्षकसेवा विवरण');
    expect(plainTextToHtml('Line 1\n\nLine 2')).toBe('<p>Line 1</p>\n<p>Line 2</p>');
  });

  it('generates clean Unicode/Devanagari and English slugs', () => {
    expect(slugify('Winter Gau Seva Camp 2026!')).toBe('winter-gau-seva-camp-2026');
    expect(slugify('सिरोंज गौसेवा समाचार')).toBe('सिरोंज-गौसेवा-समाचार');
  });

  it('hashes passwords securely with bcrypt cost 12', async () => {
    const hash = await hashPassword('GaushalaSecure2026');
    expect(hash).toMatch(/^\$2[aby]\$12\$/);
  });

  it('verifies image magic bytes, optimizes via Sharp, and respects managed asset flag on delete', async () => {
    await expect(uploadImageAsset(Buffer.from('not-a-real-image'), 'gallery')).rejects.toThrow();

    const validPng = await sharp({
      create: { width: 120, height: 80, channels: 4, background: { r: 201, g: 130, b: 40, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const uploaded = await uploadImageAsset(validPng, 'gallery', { hi: 'परीक्षण', en: 'Test' });
    expect(uploaded.provider).toBe('local');
    expect(uploaded.managed).toBe(true);
    expect(uploaded.width).toBe(120);

    const diskPath = path.resolve(LOCAL_STORAGE_ROOT, uploaded.publicId!);
    const stat = await fs.stat(diskPath);
    expect(stat.size).toBeGreaterThan(0);

    // Unmanaged assets must NEVER be deleted
    await deleteManagedAsset({ ...uploaded, managed: false });
    await expect(fs.stat(diskPath)).resolves.toBeDefined();

    // Managed assets are cleaned up cleanly
    await deleteManagedAsset(uploaded);
    await expect(fs.stat(diskPath)).rejects.toThrow();
  });
});

describe('Express HTTP Routing, Auth Guard & Redirects', () => {
  const app = createApp();

  it('serves health, robots.txt, and legacy 301 redirects', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.success).toBe(true);

    const robots = await request(app).get('/robots.txt');
    expect(robots.status).toBe(200);
    expect(robots.text).toContain('Disallow: /admin');

    const redirDonate = await request(app).get('/donation');
    expect(redirDonate.status).toBe(301);
    expect(redirDonate.headers.location).toBe('/donate');

    const redirBlogs = await request(app).get('/blogs');
    expect(redirBlogs.status).toBe(301);
    expect(redirBlogs.headers.location).toBe('/blog');
  });

  it('blocks unauthenticated requests on every admin endpoint with 401', async () => {
    const endpoints = [
      request(app).get('/api/auth/me'),
      request(app).get('/api/dashboard'),
      request(app).post('/api/blogs').send({}),
      request(app).put('/api/blogs/507f1f77bcf86cd799439011').send({}),
      request(app).delete('/api/blogs/507f1f77bcf86cd799439011'),
      request(app).post('/api/gallery'),
      request(app).delete('/api/gallery/507f1f77bcf86cd799439011'),
      request(app).post('/api/team').send({}),
      request(app).put('/api/content/home').send({}),
      request(app).get('/api/contact'),
      request(app).put('/api/settings').send({}),
      request(app).post('/api/media/upload'),
    ];
    const results = await Promise.all(endpoints);
    for (const res of results) {
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('serves API root status in API-only mode and allows Vercel + localhost CORS cleanly', async () => {
    const root = await request(app).get('/');
    expect(root.status).toBe(200);
    expect(root.body.success).toBe(true);
    expect(root.body.data.health).toBe('/api/health');

    // Production Vercel origin preflight (OPTIONS)
    const preflight = await request(app)
      .options('/api/auth/login')
      .set('Origin', PRODUCTION_FRONTEND_ORIGIN)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type, Authorization');
    expect(preflight.status).toBe(204);
    expect(preflight.headers['access-control-allow-origin']).toBe(PRODUCTION_FRONTEND_ORIGIN);
    expect(preflight.headers['access-control-allow-credentials']).toBe('true');
    expect(preflight.headers['access-control-allow-methods']).toContain('POST');
    expect(preflight.headers['access-control-allow-headers']).toContain('Authorization');
    expect(preflight.headers['access-control-allow-headers']).toContain('Content-Type');

    // Development localhost origin allowed in non-production
    const devRes = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(devRes.status).toBe(200);
    expect(devRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(devRes.headers['access-control-allow-credentials']).toBe('true');

    // Disallowed origin does not receive Access-Control-Allow-Origin
    const blocked = await request(app).get('/api/health').set('Origin', 'https://untrusted.example.com');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('normalizes trailing slashes, rejects wildcard origins, and sets cross-site secure cookie flags', () => {
    expect(normalizeOrigin('https://sant-sudha-sagar-guashala-sironj.vercel.app/')).toBe(
      PRODUCTION_FRONTEND_ORIGIN,
    );
    expect(normalizeOrigin('*')).toBeNull();
    expect(normalizeOrigin('not-a-url')).toBeNull();

    const prodOrigins = buildAllowedOrigins({
      nodeEnv: 'production',
      clientUrl: 'https://sant-sudha-sagar-guashala-sironj.vercel.app/, *',
    });
    expect(prodOrigins.has(PRODUCTION_FRONTEND_ORIGIN)).toBe(true);
    expect(prodOrigins.has('*')).toBe(false);
    expect(prodOrigins.has('http://localhost:5173')).toBe(false);

    const secureCookie = getSessionCookieOptions(true);
    expect(secureCookie.httpOnly).toBe(true);
    expect(secureCookie.secure).toBe(true);
    expect(secureCookie.sameSite).toBe('none');
    expect(secureCookie.partitioned).toBe(true);

    const clearCookie = getClearSessionCookieOptions(true);
    expect(clearCookie.sameSite).toBe('none');
    expect(clearCookie.secure).toBe(true);
    expect(clearCookie.partitioned).toBe(true);
  });
});
