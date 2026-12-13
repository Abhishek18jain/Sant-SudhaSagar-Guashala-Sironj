/**
 * Validates migrated records against legacy `blogs` & `galleries` collections.
 * Read-only on both databases. Writes `reports/validation-report.json`.
 */
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { Post } from '../src/models/Post.js';
import { GalleryImage } from '../src/models/GalleryImage.js';

export interface ValidationReport {
  generatedAt: string;
  passed: boolean;
  blogs: { legacyCount: number; migratedCount: number; missingLegacyIds: string[] };
  galleries: { legacyCount: number; migratedCount: number; missingLegacyIds: string[] };
  urlChecks: { checked: number; ok: number; failed: { id: string; url: string; status: string | number }[] };
}

export async function runMigrationValidation(options: {
  sourceDb: mongoose.mongo.Db;
  checkUrls?: boolean;
}): Promise<ValidationReport> {
  const report: ValidationReport = {
    generatedAt: new Date().toISOString(),
    passed: true,
    blogs: { legacyCount: 0, migratedCount: 0, missingLegacyIds: [] },
    galleries: { legacyCount: 0, migratedCount: 0, missingLegacyIds: [] },
    urlChecks: { checked: 0, ok: 0, failed: [] },
  };

  const colNames = (await options.sourceDb.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name);

  if (colNames.includes('blogs')) {
    const legacyIds = (await options.sourceDb.collection('blogs').find({}, { projection: { _id: 1 } }).toArray()).map(
      (d) => String(d._id),
    );
    const migratedDocs = await Post.find({ legacyId: { $in: legacyIds } })
      .select('legacyId coverImage')
      .lean();
    const migratedSet = new Set(migratedDocs.map((d) => d.legacyId));
    report.blogs.legacyCount = legacyIds.length;
    report.blogs.migratedCount = migratedDocs.length;
    report.blogs.missingLegacyIds = legacyIds.filter((id) => !migratedSet.has(id));
    if (report.blogs.missingLegacyIds.length > 0) report.passed = false;
  }

  if (colNames.includes('galleries')) {
    const legacyDocs = await options.sourceDb
      .collection('galleries')
      .find({ 'image.url': { $exists: true, $ne: '' } }, { projection: { _id: 1 } })
      .toArray();
    const legacyIds = legacyDocs.map((d) => String(d._id));
    const migratedDocs = await GalleryImage.find({ legacyId: { $in: legacyIds } })
      .select('legacyId image')
      .lean();
    const migratedSet = new Set(migratedDocs.map((d) => d.legacyId));
    report.galleries.legacyCount = legacyIds.length;
    report.galleries.migratedCount = migratedDocs.length;
    report.galleries.missingLegacyIds = legacyIds.filter((id) => !migratedSet.has(id));
    if (report.galleries.missingLegacyIds.length > 0) report.passed = false;
  }

  if (options.checkUrls) {
    const posts = await Post.find({ 'coverImage.url': /^https?:\/\// }).select('coverImage.url').lean();
    const gallery = await GalleryImage.find({ 'image.url': /^https?:\/\// }).select('image.url').lean();
    const targets = [
      ...posts.map((p) => ({ id: `post:${p._id}`, url: p.coverImage!.url })),
      ...gallery.map((g) => ({ id: `gallery:${g._id}`, url: g.image.url })),
    ];
    for (const item of targets) {
      report.urlChecks.checked++;
      try {
        const res = await fetch(item.url, { method: 'HEAD' });
        if (res.ok) report.urlChecks.ok++;
        else {
          report.urlChecks.failed.push({ id: item.id, url: item.url, status: res.status });
          report.passed = false;
        }
      } catch (err) {
        report.urlChecks.failed.push({
          id: item.id,
          url: item.url,
          status: err instanceof Error ? err.message : 'ERR',
        });
        report.passed = false;
      }
    }
  }

  return report;
}

if (process.argv[1]?.endsWith('validate-migration.ts')) {
  const checkUrls = process.argv.includes('--check-urls');
  (async () => {
    const targetConn = await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    let sourceConn: mongoose.Connection | null = null;
    try {
      const sourceDb =
        env.LEGACY_MONGODB_URI && env.LEGACY_MONGODB_URI !== env.MONGODB_URI
          ? ((sourceConn = await mongoose.createConnection(env.LEGACY_MONGODB_URI).asPromise()),
            sourceConn.db!)
          : targetConn.connection.db!;

      const report = await runMigrationValidation({ sourceDb, checkUrls });
      const reportDir = path.resolve(process.cwd(), '../../reports');
      fs.mkdirSync(reportDir, { recursive: true });
      const outPath = path.join(reportDir, 'validation-report.json');
      fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
      console.log(`Validation ${report.passed ? 'PASSED' : 'FAILED'}. Report: ${outPath}`);
      console.log(JSON.stringify(report, null, 2));
      if (!report.passed) process.exitCode = 1;
    } finally {
      if (sourceConn) await sourceConn.close();
      await mongoose.disconnect();
    }
  })().catch((err) => {
    console.error('Validation error:', err);
    process.exit(1);
  });
}
