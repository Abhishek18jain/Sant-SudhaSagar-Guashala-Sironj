import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Admin, hashPassword } from '../src/models/Admin.js';
import { runSeed } from '../scripts/seed.js';
import { runLegacyMigration } from '../scripts/migrate-legacy.js';
import { runMigrationValidation } from '../scripts/validate-migration.js';

const runDbTests = Boolean(process.env.TEST_MONGODB_URI) || process.env.RUN_MONGOMS === '1';

describe.skipIf(!runDbTests)('Full MongoDB Integration & Migration Suite', () => {
  let mongod: MongoMemoryServer | null = null;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    const uri = process.env.TEST_MONGODB_URI
      ? process.env.TEST_MONGODB_URI
      : ((mongod = await MongoMemoryServer.create({ binary: { version: '7.0.14' } })), mongod.getUri());
    await mongoose.connect(uri, { dbName: 'gaushala_test' });
    await mongoose.connection.db!.dropDatabase();
    await runSeed({ includeSampleMedia: true });
    await Admin.create({
      username: 'testadmin',
      displayName: 'Test Admin',
      email: 'admin@example.com',
      passwordHash: await hashPassword('GaushalaTest2026!'),
    });
    app = createApp();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

describe('Public API & SEO', () => {
  it('returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.dbConnected).toBe(true);
  });

  it('returns public bootstrap with Hindi default settings and verified bank/contact', async () => {
    const res = await request(app).get('/api/settings/bootstrap');
    expect(res.status).toBe(200);
    expect(res.body.data.settings.defaultLanguage).toBe('hi');
    expect(res.body.data.contact.email).toBe('Jinodayjeevdayakendrasironj@gmail.com');
  });

  it('lists all 21 seeded legacy team members in order', async () => {
    const res = await request(app).get('/api/team');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(21);
    expect(res.body.data[0].name.hi).toContain('महेंद्र');
  });

  it('serves robots.txt and sitemap.xml', async () => {
    const robots = await request(app).get('/robots.txt');
    expect(robots.status).toBe(200);
    expect(robots.text).toContain('Sitemap:');

    const sitemap = await request(app).get('/sitemap.xml');
    expect(sitemap.status).toBe(200);
    expect(sitemap.text).toContain('<urlset');
    expect(sitemap.text).toContain('/donate');
  });

  it('validates contact inquiries and blocks honeypot spam', async () => {
    const bad = await request(app).post('/api/contact').send({
      name: 'A',
      phone: '',
      email: '',
      subject: 'general',
      message: 'short',
    });
    expect(bad.status).toBe(400);

    const spam = await request(app).post('/api/contact').send({
      name: 'Spam Bot',
      phone: '+91 9876543210',
      email: 'bot@example.com',
      subject: 'general',
      message: 'Buy cheap things now click here please',
      website: 'https://spam.example',
    });
    expect(spam.status).toBe(400);

    const ok = await request(app).post('/api/contact').send({
      name: 'Ramesh Jain',
      phone: '+91 9826000001',
      email: '',
      subject: 'volunteer',
      message: 'I would like to volunteer on weekends at the Gaushala.',
    });
    expect(ok.status).toBe(201);
    expect(ok.body.data.received).toBe(true);
  });
});

describe('Authorization Enforcement', () => {
  it('blocks unauthenticated access to all admin endpoints', async () => {
    const checks = await Promise.all([
      request(app).get('/api/dashboard'),
      request(app).get('/api/auth/me'),
      request(app).post('/api/blogs').send({}),
      request(app).post('/api/gallery'),
      request(app).delete('/api/gallery/507f1f77bcf86cd799439011'),
      request(app).post('/api/team').send({}),
      request(app).put('/api/content/home').send({}),
      request(app).get('/api/contact'),
      request(app).put('/api/settings').send({}),
    ]);
    for (const res of checks) {
      expect(res.status).toBe(401);
    }
  });
});

describe('Authenticated Admin Flows', () => {
  const agent = request.agent(createApp());

  beforeAll(async () => {
    // Re-bind agent to shared app instance
    const res = await request(app).post('/api/auth/login').send({
      username: 'testadmin',
      password: 'WrongPassword123',
    });
    expect(res.status).toBe(401);
  });

  it('logs in, performs Blog/Gallery/Team/Content/Message/Settings CRUD, and logs out', async () => {
    const adminAgent = request.agent(app);

    // 1. Login
    const loginRes = await adminAgent.post('/api/auth/login').send({
      username: 'testadmin',
      password: 'GaushalaTest2026!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.username).toBe('testadmin');

    // 2. Dashboard counts
    const dash = await adminAgent.get('/api/dashboard');
    expect(dash.status).toBe(200);
    expect(dash.body.data.counts.team).toBe(21);
    expect(dash.body.data.counts.unreadMessages).toBeGreaterThanOrEqual(1);

    // 3. Create blog (with XSS script stripped)
    const createBlog = await adminAgent.post('/api/blogs').send({
      title: { hi: 'शीतकालीन गौसेवा शिविर', en: 'Winter Gau Seva Camp' },
      slug: '',
      excerpt: { hi: '', en: '' },
      content: {
        hi: '<p>सेवा विवरण</p><script>alert(1)</script>',
        en: '<p>Camp details</p><img src=x onerror=alert(1)>',
      },
      coverImage: null,
      status: 'published',
      seo: { title: { hi: '', en: '' }, description: { hi: '', en: '' } },
    });
    expect(createBlog.status).toBe(201);
    const blogId = createBlog.body.data._id;
    const blogSlug = createBlog.body.data.slug;
    expect(createBlog.body.data.content.hi).not.toContain('<script>');
    expect(createBlog.body.data.content.en).not.toContain('onerror');

    // Public blog detail works
    const publicDetail = await request(app).get(`/api/blogs/${blogSlug}`);
    expect(publicDetail.status).toBe(200);

    // Update & delete blog
    const updBlog = await adminAgent.put(`/api/blogs/${blogId}`).send({
      title: { hi: 'शीतकालीन गौसेवा शिविर (अद्यतन)', en: 'Winter Gau Seva Camp Updated' },
      slug: blogSlug,
      excerpt: { hi: 'संक्षिप्त विवरण', en: 'Short summary' },
      content: { hi: '<p>अद्यतन सामग्री</p>', en: '<p>Updated content</p>' },
      coverImage: null,
      status: 'draft',
      seo: { title: { hi: '', en: '' }, description: { hi: '', en: '' } },
    });
    expect(updBlog.status).toBe(200);
    expect(updBlog.body.data.status).toBe('draft');

    // Draft should now 404 publicly
    const draftPublic = await request(app).get(`/api/blogs/${blogSlug}`);
    expect(draftPublic.status).toBe(404);

    const delBlog = await adminAgent.delete(`/api/blogs/${blogId}`);
    expect(delBlog.status).toBe(200);

    // 4. Upload real PNG to Gallery, update metadata, delete
    const pngBuffer = await sharp({
      create: { width: 80, height: 60, channels: 4, background: { r: 201, g: 130, b: 40, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const uploadRes = await adminAgent
      .post('/api/gallery')
      .field('category', 'care')
      .field('titleHi', 'परीक्षण चित्र')
      .attach('images', pngBuffer, { filename: 'test.png', contentType: 'image/png' });
    expect(uploadRes.status).toBe(201);
    const imgId = uploadRes.body.data[0]._id;

    const updImg = await adminAgent.put(`/api/gallery/${imgId}`).send({
      title: { hi: 'परीक्षण चित्र', en: 'Test Photo' },
      description: { hi: '', en: '' },
      category: 'feeding',
      featured: true,
      order: 5,
    });
    expect(updImg.status).toBe(200);
    expect(updImg.body.data.category).toBe('feeding');

    const delImg = await adminAgent.delete(`/api/gallery/${imgId}`);
    expect(delImg.status).toBe(200);

    // Reject disguised non-image file
    const fakeUpload = await adminAgent
      .post('/api/gallery')
      .attach('images', Buffer.from('not-an-image'), { filename: 'evil.png', contentType: 'image/png' });
    expect(fakeUpload.status).toBe(400);

    // 5. Team CRUD
    const newMember = await adminAgent.post('/api/team').send({
      name: { hi: 'परीक्षण सदस्य', en: 'Test Volunteer' },
      designation: { hi: 'गौसेवक', en: 'Volunteer' },
      photo: null,
      photoPosition: 'center top',
      order: 99,
      active: true,
    });
    expect(newMember.status).toBe(201);
    const memberId = newMember.body.data._id;
    const delMember = await adminAgent.delete(`/api/team/${memberId}`);
    expect(delMember.status).toBe(200);

    // 6. Messages inbox: list -> mark read -> delete
    const msgs = await adminAgent.get('/api/contact');
    expect(msgs.status).toBe(200);
    expect(msgs.body.data.length).toBeGreaterThanOrEqual(1);
    const msgId = msgs.body.data[0]._id;
    const markRead = await adminAgent.patch(`/api/contact/${msgId}/read`).send({ read: true });
    expect(markRead.status).toBe(200);
    expect(markRead.body.data.read).toBe(true);
    const delMsg = await adminAgent.delete(`/api/contact/${msgId}`);
    expect(delMsg.status).toBe(200);

    // 7. Logout clears session
    const logoutRes = await adminAgent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);
    const meAfter = await adminAgent.get('/api/auth/me');
    expect(meAfter.status).toBe(401);

    // Keep unused variable quiet
    expect(agent).toBeDefined();
  });
});

describe('Legacy Data Migration & Redirects', () => {
  it('migrates legacy blogs & galleries idempotently and redirects /blogs/:legacyId', async () => {
    const db = mongoose.connection.db!;
    const legacyBlogId = new mongoose.Types.ObjectId();
    const legacyBlogStringImgId = new mongoose.Types.ObjectId();
    const legacyGalId = new mongoose.Types.ObjectId();

    await db.collection('blogs').insertMany([
      {
        _id: legacyBlogId,
        title: 'सिरोंज गौसेवा समाचार',
        content: 'पहला अनुच्छेद\n\nदूसरा अनुच्छेद',
        image: {
          url: 'https://res.cloudinary.com/demo/image/upload/v1/Gaushala_Blogs/sample1.jpg',
          filename: 'Gaushala_Blogs/sample1',
        },
        createdAt: new Date('2025-06-20T10:00:00Z'),
      },
      {
        _id: legacyBlogStringImgId,
        title: 'Legacy Bug Recovery Post',
        content: 'Recovered after legacy update bug.',
        image: 'https://res.cloudinary.com/demo/image/upload/v1/Gaushala_Blogs/sample2.jpg',
        createdAt: new Date('2025-06-21T10:00:00Z'),
      },
    ]);

    await db.collection('galleries').insertOne({
      _id: legacyGalId,
      image: {
        url: 'https://res.cloudinary.com/demo/image/upload/v1/Gaushala_Blogs/gal1.jpg',
        filename: 'Gaushala_Blogs/gal1',
      },
      uploadedAt: new Date('2025-06-20T12:00:00Z'),
    });

    // First run migrates all records
    const first = await runLegacyMigration({ sourceDb: db });
    expect(first.blogs.migrated).toBe(2);
    expect(first.galleries.migrated).toBe(1);

    // Second run is strictly idempotent (0 new, all skipped)
    const second = await runLegacyMigration({ sourceDb: db });
    expect(second.blogs.migrated).toBe(0);
    expect(second.blogs.skipped).toBe(2);
    expect(second.galleries.migrated).toBe(0);
    expect(second.galleries.skipped).toBe(1);

    // Validation passes
    const val = await runMigrationValidation({ sourceDb: db, checkUrls: false });
    expect(val.passed).toBe(true);
    expect(val.blogs.missingLegacyIds).toHaveLength(0);
    expect(val.galleries.missingLegacyIds).toHaveLength(0);

    // Legacy URL redirect resolves to new slug
    const redir = await request(app).get(`/blogs/${legacyBlogId.toString()}`);
    expect(redir.status).toBe(301);
    expect(redir.headers.location).toMatch(/^\/blog\//);
  });
});
});
