import type { Request, Response } from 'express';
import { Post } from '../models/Post.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const STATIC_PATHS = ['', '/about', '/mission', '/seva', '/team', '/gallery', '/blog', '/donate', '/contact', '/privacy'];

export const getRobotsTxt = (_req: Request, res: Response) => {
  const base = env.PUBLIC_SITE_URL.replace(/\/$/, '');
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nSitemap: ${base}/sitemap.xml\n`;
  res.type('text/plain').send(body);
};

export const getSitemapXml = asyncHandler(async (_req: Request, res: Response) => {
  const base = env.PUBLIC_SITE_URL.replace(/\/$/, '');
  const posts = await Post.find({ status: 'published' })
    .select('slug updatedAt')
    .sort({ publishedAt: -1 })
    .lean();

  const urls = [
    ...STATIC_PATHS.map((p) => `<url><loc>${base}${p}</loc><changefreq>weekly</changefreq></url>`),
    ...posts.map(
      (p) =>
        `<url><loc>${base}/blog/${encodeURIComponent(p.slug)}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod><changefreq>monthly</changefreq></url>`,
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  res.type('application/xml').send(xml);
});

/** Preserve legacy URLs from the old EJS app */
export const redirectLegacyBlog = asyncHandler(async (req: Request, res: Response) => {
  const legacyId = String(req.params.legacyId ?? '').trim();
  const post = await Post.findOne({ legacyId, status: 'published' }).select('slug').lean();
  if (post) {
    return res.redirect(301, `/blog/${encodeURIComponent(post.slug)}`);
  }
  return res.redirect(302, '/blog');
});
