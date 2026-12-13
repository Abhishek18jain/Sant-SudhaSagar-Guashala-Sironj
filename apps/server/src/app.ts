import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import pinoHttp from 'pino-http';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import apiRoutes, { createApiRouter } from './routes/index.js';
import type { ChatRouterOptions } from './routes/chatRoutes.js';
import { getRobotsTxt, getSitemapXml, redirectLegacyBlog } from './controllers/seoController.js';
import { generalLimiter } from './middleware/rateLimiters.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { LOCAL_STORAGE_ROOT } from './services/mediaService.js';

export interface CreateAppOptions {
  /** Override session store (e.g. MemoryStore in unit/integration tests, MongoStore in dev/prod). */
  sessionStore?: session.Store;
  /** MongoDB URI used by MongoStore when sessionStore is omitted. */
  mongoUri?: string;
  /** Override chatbot service / rate limiter (used in automated tests). */
  chatOptions?: ChatRouterOptions;
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false, // SPA handles asset loading (Cloudinary + self-hosted fonts)
    }),
  );

  const allowedOrigins = env.CLIENT_URL.split(',').map((s) => s.trim()).filter(Boolean);
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    }),
  );

  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(
      pinoHttp({
        logger,
        autoLogging: {
          ignore: (req) => req.url === '/api/health',
        },
      }),
    );
  }

  const store =
    options.sessionStore ??
    (env.NODE_ENV === 'test'
      ? undefined
      : MongoStore.create({
          mongoUrl: options.mongoUri ?? env.MONGODB_URI,
          collectionName: 'sessions',
          ttl: 60 * 60 * 24 * 7, // 7 days
        }));

  app.use(
    session({
      name: 'jeevdaya.sid',
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      store,
      cookie: {
        httpOnly: true,
        sameSite: env.COOKIE_SECURE ? 'none' : 'lax',
        secure: Boolean(env.COOKIE_SECURE),
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      },
    }),
  );

  // Local uploaded media fallback (when Cloudinary is not configured)
  app.use(
    '/media/uploads',
    express.static(LOCAL_STORAGE_ROOT, {
      maxAge: '7d',
      immutable: true,
    }),
  );

  // SEO & legacy EJS URL redirects
  app.get('/robots.txt', getRobotsTxt);
  app.get('/sitemap.xml', getSitemapXml);
  app.get('/donation', (_req, res) => res.redirect(301, '/donate'));
  app.get('/blogs', (_req, res) => res.redirect(301, '/blog'));
  app.get('/blogs/:legacyId', redirectLegacyBlog);
  app.get('/login', (_req, res) => res.redirect(302, '/admin/login'));

  // REST API
  const mountedApiRoutes = options.chatOptions
    ? createApiRouter({ chatOptions: options.chatOptions })
    : apiRoutes;
  app.use('/api', generalLimiter, mountedApiRoutes);
  app.use('/api', notFound);

  // In production single-service mode, serve built React SPA if present
  const clientDist = path.resolve(process.cwd(), '../client/dist');
  if (env.NODE_ENV === 'production' && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '30d', index: false }));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  } else {
    app.use(notFound);
  }

  app.use(errorHandler);
  return app;
}
