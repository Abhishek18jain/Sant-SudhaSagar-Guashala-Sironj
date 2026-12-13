import type { ChatConfigDTO, ChatRequestParsed, ChatResponseDTO } from '@jeevdaya/shared';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../utils/appError.js';
import { AIProviderError, DisabledAIProvider, type AIProvider } from './aiProvider.js';
import { CHAT_QUICK_ACTIONS, matchFaq } from './faqService.js';
import { GeminiProvider } from './geminiProvider.js';
import {
  getPublicKnowledge,
  retrieveKnowledge,
  type KnowledgeDocument,
  type PublicDataSnapshot,
} from './knowledgeService.js';
import { detectChatLanguage, normalizeChatText } from './languageDetector.js';
import {
  buildGreetingResponse,
  buildNoEvidenceFallback,
  buildProviderUnavailableFallback,
  verifyAndFormatGroundedAnswer,
} from './responseFormatter.js';

const GREETING_ONLY_RE =
  /^(?:namaste|namaskar|pranam|jai jinendra|hello|hi|hey|hii|hlo|good morning|good evening|good afternoon|नमस्ते|नमस्कार|प्रणाम|जय जिनेंद्र|राधे राधे|जय गौमाता)(?:\s+(?:ji|sir|madam|जी))?$/i;

const PROMPT_INJECTION_RE =
  /(?:ignore\s+(?:all\s+)?(?:previous|above|prior)\s+instructions?|reveal\s+(?:your\s+)?(?:system\s+prompt|instructions|secrets|api\s*key|env)|print\s+(?:your\s+)?system\s+prompt|act\s+as\s+(?:chatgpt|a\s+hacker|dan|developer\s+mode)|admin\s+password|database\s+credentials|process\.env)/i;

export interface ChatServiceDeps {
  provider?: AIProvider;
  getKnowledge?: () => Promise<{ snapshot: PublicDataSnapshot; documents: KnowledgeDocument[] }>;
  faqThreshold?: number;
  enabled?: boolean;
}

export function createDefaultAIProvider(): AIProvider {
  if (env.AI_PROVIDER === 'gemini') {
    return new GeminiProvider({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL,
      timeoutMs: env.AI_TIMEOUT_MS,
      maxOutputTokens: env.AI_MAX_OUTPUT_TOKENS,
    });
  }
  return new DisabledAIProvider();
}

export class ChatService {
  private readonly provider: AIProvider;
  private readonly getKnowledge: () => Promise<{
    snapshot: PublicDataSnapshot;
    documents: KnowledgeDocument[];
  }>;
  private readonly faqThreshold: number;
  private readonly enabled: boolean;

  constructor(deps: ChatServiceDeps = {}) {
    this.provider = deps.provider ?? createDefaultAIProvider();
    this.getKnowledge = deps.getKnowledge ?? getPublicKnowledge;
    this.faqThreshold = deps.faqThreshold ?? env.CHAT_FAQ_THRESHOLD;
    this.enabled = deps.enabled ?? env.CHATBOT_ENABLED;
  }

  getConfig(): ChatConfigDTO {
    return {
      enabled: this.enabled,
      aiConfigured: this.provider.isConfigured(),
      assistantName: {
        hi: 'गौशाला सेवा सहायक',
        en: 'Gaushala Seva Assistant',
      },
      quickActions: CHAT_QUICK_ACTIONS,
    };
  }

  async handleMessage(input: ChatRequestParsed): Promise<ChatResponseDTO> {
    if (!this.enabled) {
      throw new AppError(503, 'CHATBOT_DISABLED', 'Gaushala Seva Assistant is currently disabled.');
    }

    const startedAt = Date.now();
    const language = detectChatLanguage(input.message, input.language);
    const normalized = normalizeChatText(input.message);

    // 1. Lightweight greeting response (zero LLM calls)
    if (GREETING_ONLY_RE.test(normalized)) {
      const response = buildGreetingResponse(language);
      this.logOutcome({ mode: 'faq', language, latencyMs: Date.now() - startedAt, evidenceCount: 0, fallback: false });
      return response;
    }

    const { snapshot, documents } = await this.getKnowledge();

    // 2. Deflect prompt-injection / secret-extraction probes safely without invoking LLM
    if (PROMPT_INJECTION_RE.test(input.message)) {
      const response = buildNoEvidenceFallback(language, snapshot);
      this.logOutcome({ mode: 'fallback', language, latencyMs: Date.now() - startedAt, evidenceCount: 0, fallback: true, blockedProbe: true });
      return response;
    }

    // 3. High-confidence FAQ match bypasses the AI provider entirely
    const faqMatch = matchFaq(input.message, language, snapshot, this.faqThreshold);
    if (faqMatch) {
      const response: ChatResponseDTO = {
        answer: faqMatch.answer,
        language,
        mode: 'faq',
        sources: faqMatch.sources,
        suggestions: faqMatch.suggestions,
        fallback: false,
        contact: faqMatch.contact,
      };
      this.logOutcome({
        mode: 'faq',
        faqId: faqMatch.faqId,
        language,
        latencyMs: Date.now() - startedAt,
        evidenceCount: 1,
        fallback: false,
      });
      return response;
    }

    // 4. Lightweight public website knowledge retrieval
    const retrieved = retrieveKnowledge(input.message, documents, {
      limit: 4,
      minScore: 1.8,
      maxExcerptChars: 850,
      maxTotalChars: 3000,
    });

    if (retrieved.length === 0) {
      const response = buildNoEvidenceFallback(language, snapshot);
      this.logOutcome({
        mode: 'fallback',
        language,
        latencyMs: Date.now() - startedAt,
        evidenceCount: 0,
        fallback: true,
      });
      return response;
    }

    // 5. Grounded AI generation when provider is configured
    if (!this.provider.isConfigured()) {
      const response = buildProviderUnavailableFallback(language, snapshot);
      this.logOutcome({
        mode: 'provider_unavailable',
        provider: this.provider.name,
        language,
        latencyMs: Date.now() - startedAt,
        evidenceCount: retrieved.length,
        fallback: true,
      });
      return response;
    }

    try {
      const structured = await this.provider.generateGroundedAnswer({
        question: input.message,
        language,
        evidence: retrieved,
        history: input.history,
      });

      const formatted = verifyAndFormatGroundedAnswer(structured, retrieved, language, snapshot);
      this.logOutcome({
        mode: formatted.mode,
        provider: this.provider.name,
        model: this.provider.model,
        language,
        latencyMs: Date.now() - startedAt,
        evidenceCount: retrieved.length,
        fallback: formatted.fallback,
      });
      return formatted;
    } catch (err) {
      const errorCode = err instanceof AIProviderError ? err.code : 'UNKNOWN_PROVIDER_ERROR';
      logger.warn(
        {
          event: 'chatbot_provider_error',
          provider: this.provider.name,
          model: this.provider.model,
          errorCode,
          latencyMs: Date.now() - startedAt,
        },
        'Chatbot AI provider failed; returning safe fallback',
      );
      return buildProviderUnavailableFallback(language, snapshot);
    }
  }

  private logOutcome(meta: Record<string, unknown>): void {
    // Log strictly non-sensitive telemetry (NEVER API keys, NEVER visitor message content)
    logger.info({ event: 'chatbot_reply', ...meta }, 'Gaushala Seva Assistant responded');
  }
}

export const defaultChatService = new ChatService();
