import type { Request, Response } from 'express';
import { chatRequestSchema } from '@jeevdaya/shared';
import { defaultChatService, type ChatService } from '../services/chat/chatService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOk } from '../utils/response.js';

export function createChatController(service: ChatService = defaultChatService) {
  const getChatConfig = asyncHandler(async (_req: Request, res: Response) => {
    return sendOk(res, service.getConfig());
  });

  const postChatMessage = asyncHandler(async (req: Request, res: Response) => {
    const parsed = chatRequestSchema.parse(req.body);
    const reply = await service.handleMessage(parsed);
    return sendOk(res, reply);
  });

  return { getChatConfig, postChatMessage };
}
