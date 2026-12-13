import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import blogRoutes from './blogRoutes.js';
import galleryRoutes from './galleryRoutes.js';
import teamRoutes from './teamRoutes.js';
import contentRoutes from './contentRoutes.js';
import contactRoutes from './contactRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import mediaRoutes from './mediaRoutes.js';
import chatRoutes, { createChatRouter, type ChatRouterOptions } from './chatRoutes.js';
import { hasCloudinary } from '../config/env.js';

export function createApiRouter(options?: { chatOptions?: ChatRouterOptions }) {
  const router = Router();

  router.get('/health', (_req, res) => {
    const dbState = mongoose.connection.readyState;
    res.json({
      success: true,
      data: {
        status: dbState === 1 ? 'ok' : 'degraded',
        dbConnected: dbState === 1,
        mediaProvider: hasCloudinary ? 'cloudinary' : 'local',
        timestamp: new Date().toISOString(),
      },
    });
  });

  router.use('/auth', authRoutes);
  router.use('/blogs', blogRoutes);
  router.use('/gallery', galleryRoutes);
  router.use('/team', teamRoutes);
  router.use('/content', contentRoutes);
  router.use('/contact', contactRoutes);
  router.use('/settings', settingsRoutes);
  router.use('/dashboard', dashboardRoutes);
  router.use('/media', mediaRoutes);
  router.use('/chat', options?.chatOptions ? createChatRouter(options.chatOptions) : chatRoutes);

  return router;
}

export default createApiRouter();
