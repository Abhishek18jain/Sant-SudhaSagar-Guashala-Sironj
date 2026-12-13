import { z } from 'zod';
import type { ChatHistoryItem, ChatLanguage } from '@jeevdaya/shared';
import type { RetrievedDocument } from './knowledgeService.js';

export interface AIProviderRequest {
  question: string;
  language: ChatLanguage;
  evidence: RetrievedDocument[];
  history: ChatHistoryItem[];
}

export const aiStructuredResponseSchema = z.object({
  answer: z.string().trim().max(2500),
  sourceIds: z.array(z.string().trim().min(1).max(120)).max(6).default([]),
  insufficientEvidence: z.boolean(),
  suggestedQuestions: z.array(z.string().trim().min(1).max(120)).max(4).default([]),
});

export type AIProviderStructuredResponse = z.infer<typeof aiStructuredResponseSchema>;

export type AIProviderErrorCode =
  | 'PROVIDER_UNAVAILABLE'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_HTTP_ERROR'
  | 'PROVIDER_MALFORMED_RESPONSE';

export class AIProviderError extends Error {
  readonly code: AIProviderErrorCode;
  readonly statusCode?: number;

  constructor(code: AIProviderErrorCode, message: string, statusCode?: number) {
    super(message);
    this.name = 'AIProviderError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface AIProvider {
  readonly name: string;
  readonly model: string;
  isConfigured(): boolean;
  generateGroundedAnswer(req: AIProviderRequest): Promise<AIProviderStructuredResponse>;
}

export class DisabledAIProvider implements AIProvider {
  readonly name = 'none';
  readonly model = 'none';

  isConfigured(): boolean {
    return false;
  }

  async generateGroundedAnswer(): Promise<AIProviderStructuredResponse> {
    throw new AIProviderError('PROVIDER_UNAVAILABLE', 'AI provider is disabled');
  }
}
