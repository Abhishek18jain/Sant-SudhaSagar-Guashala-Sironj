/**
 * Idempotent, non-destructive migration script from legacy `blogs` & `galleries` collections
 * into the new `posts` & `gallery_images` collections.
 *
 * - NEVER deletes, drops, or modifies legacy collections.
 * - Preserves all Cloudinary URLs and public_ids verbatim (`managed: false`).
 * - Records `legacyId` so re-running skips already-migrated documents safely.
 * - Supports `--dry-run`.
 * - Writes `reports/migration-report.json`.
 */
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { Post } from '../src/models/Post.js';
import { GalleryImage } from '../src/models/GalleryImage.js';
import { plainTextToHtml, sanitizeRichHtml, stripHtml } from '../src/utils/sanitize.js';
import { slugify } from '../src/utils/slug.js';

interface LegacyBlog {
  _id: mongoose.Types.ObjectId;
  title?: string;
  content?: string;
  image?: { url?: string; filename?: string } | string;
  createdAt?: Date;
}

interface LegacyGallery {
  _id: mongoose.Types.ObjectId;
  image?: { url?: string; filename?: string };
  uploadedAt?: Date;
}

export interface MigrationReport {
  generatedAt: string;
  dryRun: boolean;
  blogs: { found: number; migrated: number; skipped: number; warnings: string[] };
  galleries: { found: number; migrated: number; skipped: number; warnings: string[] };
}

function detectProvider(url: string): 'cloudinary' | 'static' | 'external' {
  if (url.includes('res.cloudinary.com')) return 'cloudinary';
  if (url.startsWith('/')) return 'static';
  return 'external';
}

export async function runLegacyMigration(options: {
  sourceDb: mongoose.mongo.Db;
  dryRun?: boolean;
}): Promise<MigrationReport> {
  const dryRun = Boolean(options.dryRun);
  const report: MigrationReport = {
    generatedAt: new Date().toISOString(),
    dryRun,
    blogs: { found: 0, migrated: 0, skipped: 0, warnings: [] },
    galleries: { found: 0, migrated: 0, skipped: 0, warnings: [] },
  };

  const collections = (await options.sourceDb.listCollections({}, { nameOnly: true }).toArray()).map(
    (c) => c.name,
  );

  // 1. Migrate legacy `blogs` -> `posts`
  if (collections.includes('blogs')) {
    const legacyBlogs = (await options.sourceDb
      .collection('blogs')
      .find({})
      .sort({ createdAt: 1 })
      .toArray()) as unknown as LegacyBlog[];

    report.blogs.found = legacyBlogs.length;

    for (const doc of legacyBlogs) {
      const legacyId = String(doc._id);
      const already = await Post.findOne({ legacyId }).select('_id').lean();
      if (already) {
        report.blogs.skipped++;
        continue;
      }

      const rawTitle = String(doc.title ?? 'Untitled Post').trim();
      const rawContent = String(doc.content ?? '').trim();
      const htmlContent = sanitizeRichHtml(
        /<[a-z][\s\S]*>/i.test(rawContent) ? rawContent : plainTextToHtml(rawContent),
      );
      const plain = stripHtml(htmlContent);
      const excerptText = plain.length > 220 ? `${plain.slice(0, 217)}...` : plain;

      let coverImage = null;
      if (typeof doc.image === 'string' && doc.image.trim()) {
        // Legacy update bug sometimes stored a plain URL string instead of {url, filename}
        const url = doc.image.trim();
        coverImage = {
          url,
          publicId: '',
          provider: detectProvider(url),
          alt: { hi: rawTitle, en: rawTitle },
          managed: false,
        };
        report.blogs.warnings.push(`Blog ${legacyId}: legacy string image URL recovered`);
      } else if (doc.image && typeof doc.image === 'object' && doc.image.url) {
        const url = String(doc.image.url).trim();
        coverImage = {
          url,
          publicId: String(doc.image.filename ?? '').trim(),
          provider: detectProvider(url),
          alt: { hi: rawTitle, en: rawTitle },
          managed: false,
        };
      } else {
        report.blogs.warnings.push(`Blog ${legacyId}: no image URL present`);
      }

      const baseSlug = slugify(rawTitle, `blog-${legacyId.slice(-6)}`);
      let slug = baseSlug;
      let counter = 2;
      while (await Post.findOne({ slug }).select('_id').lean()) {
        slug = `${baseSlug}-${counter++}`;
      }

      const createdAt = doc.createdAt ? new Date(doc.createdAt) : doc._id.getTimestamp();

      if (!dryRun) {
        await Post.create({
          title: { hi: rawTitle, en: '' },
          slug,
          excerpt: { hi: excerptText, en: '' },
          content: { hi: htmlContent, en: '' },
          coverImage,
          status: 'published',
          seo: {
            title: { hi: rawTitle.slice(0, 80), en: '' },
            description: { hi: excerptText.slice(0, 200), en: '' },
          },
          publishedAt: createdAt,
          legacyId,
        });
      }
      report.blogs.migrated++;
    }
  } else {
    report.blogs.warnings.push('Source database has no legacy `blogs` collection');
  }

  // 2. Migrate legacy `galleries` -> `gallery_images`
  if (collections.includes('galleries')) {
    const legacyGallery = (await options.sourceDb
      .collection('galleries')
      .find({})
      .sort({ uploadedAt: 1 })
      .toArray()) as unknown as LegacyGallery[];

    report.galleries.found = legacyGallery.length;

    let order = 100;
    for (const doc of legacyGallery) {
      const legacyId = String(doc._id);
      const already = await GalleryImage.findOne({ legacyId }).select('_id').lean();
      if (already) {
        report.galleries.skipped++;
        continue;
      }

      const url = doc.image?.url ? String(doc.image.url).trim() : '';
      const publicId = doc.image?.filename ? String(doc.image.filename).trim() : '';
      if (!url) {
        report.galleries.warnings.push(`Gallery ${legacyId}: skipped because image.url is empty`);
        report.galleries.skipped++;
        continue;
      }

      if (!dryRun) {
        await GalleryImage.create({
          image: {
            url,
            publicId,
            provider: detectProvider(url),
            alt: { hi: 'संत सुधासागर गौशाला छायाचित्र', en: 'Sant Sudhasagar Gaushala photograph' },
            managed: false,
          },
          title: { hi: '', en: '' },
          description: { hi: '', en: '' },
          category: 'shelter',
          featured: false,
          order: order++,
          legacyId,
        });
      }
      report.galleries.migrated++;
    }
  } else {
    report.galleries.warnings.push('Source database has no legacy `galleries` collection');
  }

  return report;
}

if (process.argv[1]?.endsWith('migrate-legacy.ts')) {
  const dryRun = process.argv.includes('--dry-run');
  (async () => {
    const targetConn = await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    let sourceConn: mongoose.Connection | null = null;
    try {
      const sourceDb =
        env.LEGACY_MONGODB_URI && env.LEGACY_MONGODB_URI !== env.MONGODB_URI
          ? ((sourceConn = await mongoose.createConnection(env.LEGACY_MONGODB_URI).asPromise()),
            sourceConn.db!)
          : targetConn.connection.db!;

      const report = await runLegacyMigration({ sourceDb, dryRun });
      const reportDir = path.resolve(process.cwd(), '../../reports');
      fs.mkdirSync(reportDir, { recursive: true });
      const outPath = path.join(reportDir, 'migration-report.json');
      fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
      console.log(`Migration ${dryRun ? '(DRY RUN) ' : ''}complete. Report written to ${outPath}`);
      console.log(JSON.stringify(report, null, 2));
    } finally {
      if (sourceConn) await sourceConn.close();
      await mongoose.disconnect();
    }
  })().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
}
