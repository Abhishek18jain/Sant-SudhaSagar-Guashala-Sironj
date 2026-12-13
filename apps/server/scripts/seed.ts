import { CONTENT_KEYS } from '@jeevdaya/shared';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Content } from '../src/models/Content.js';
import { Settings } from '../src/models/Settings.js';
import { TeamMember } from '../src/models/TeamMember.js';
import { GalleryImage } from '../src/models/GalleryImage.js';
import { Post } from '../src/models/Post.js';
import {
  DEFAULT_CONTENT,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_POSTS,
  DEFAULT_SETTINGS,
  DEFAULT_TEAM_MEMBERS,
} from '../src/services/seedData.js';

export async function runSeed(options: { includeSampleMedia?: boolean } = {}) {
  const { includeSampleMedia = true } = options;
  const stats = {
    settingsCreated: false,
    contentSectionsCreated: 0,
    teamMembersCreated: 0,
    galleryImagesCreated: 0,
    postsCreated: 0,
  };

  // 1. Settings (idempotent)
  const existingSettings = await Settings.findOne({ key: 'site' }).lean();
  if (!existingSettings) {
    await Settings.create({ key: 'site', ...DEFAULT_SETTINGS });
    stats.settingsCreated = true;
  }

  // 2. Website Content sections (idempotent per key)
  for (const key of CONTENT_KEYS) {
    const existing = await Content.findOne({ key }).lean();
    if (!existing) {
      await Content.create({ key, data: DEFAULT_CONTENT[key] });
      stats.contentSectionsCreated++;
    }
  }

  // 3. Team members (21 verified legacy members — only insert if collection is empty)
  const teamCount = await TeamMember.countDocuments();
  if (teamCount === 0) {
    await TeamMember.insertMany(
      DEFAULT_TEAM_MEMBERS.map((m) => ({
        ...m,
        active: true,
      })),
    );
    stats.teamMembersCreated = DEFAULT_TEAM_MEMBERS.length;
  }

  if (includeSampleMedia) {
    // 4. Authentic local Gaushala photos (only if gallery is empty)
    const galleryCount = await GalleryImage.countDocuments();
    if (galleryCount === 0) {
      await GalleryImage.insertMany(
        DEFAULT_GALLERY_ITEMS.map((g) => ({
          image: {
            url: g.url,
            publicId: '',
            provider: 'static',
            alt: g.title,
            managed: false,
          },
          title: g.title,
          description: g.description,
          category: g.category,
          featured: g.featured,
          order: g.order,
        })),
      );
      stats.galleryImagesCreated = DEFAULT_GALLERY_ITEMS.length;
    }

    // 5. Factual bilingual stories derived from legacy about.ejs (only if posts empty)
    const postCount = await Post.countDocuments();
    if (postCount === 0) {
      await Post.insertMany(
        DEFAULT_POSTS.map((p, idx) => ({
          ...p,
          publishedAt: new Date(Date.now() - idx * 86_400_000 * 7),
        })),
      );
      stats.postsCreated = DEFAULT_POSTS.length;
    }
  }

  return stats;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('seed.ts')) {
  const skipMedia = process.argv.includes('--content-only');
  connectDatabase()
    .then(() => runSeed({ includeSampleMedia: !skipMedia }))
    .then((res) => {
      console.log('Seed complete:', JSON.stringify(res, null, 2));
      return disconnectDatabase();
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
