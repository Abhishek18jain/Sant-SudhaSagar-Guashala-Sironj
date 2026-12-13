import express, { Router } from 'express';
import { createChatController } from '../controllers/chatController.js';
import { chatLimiter, createChatLimiter } from '../middleware/rateLimiters.js';
import type { ChatService } from '../services/chat/chatService.js';

export interface ChatRouterOptions {
  service?: ChatService;
  rateLimit?: { limit?: number; windowMs?: number; bypassInTest?: boolean };
}

export function createChatRouter(options: ChatRouterOptions = {}) {
  const router = Router();
  const controller = createChatController(options.service);
  const limiter = options.rateLimit ? createChatLimiter(options.rateLimit) : chatLimiter;

  router.get('/config', controller.getChatConfig);
  router.post('/', limiter, express.json({ limit: '16kb' }), controller.postChatMessage);

  return router;
}

export default createChatRouter();
