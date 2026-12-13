import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  CHAT_HISTORY_MAX_ITEMS,
  CHAT_MESSAGE_MAX_LENGTH,
  type ChatContactActionDTO,
  type ChatHistoryItem,
  type ChatQuickActionDTO,
  type ChatSourceDTO,
} from '@jeevdaya/shared';
import {
  AlertCircle,
  ArrowUpRight,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import { api, ApiClientError } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';

const WELCOME_MESSAGE =
  'Namaste! 🙏 Gaushala mein aapka swagat hai. Main aapki Gaushala, Gau Seva aur donation se judi jaankari mein madad kar sakta hoon.';

const DEFAULT_QUICK_ACTIONS: ChatQuickActionDTO[] = [
  {
    id: 'about-gaushala',
    label: { hi: 'गौशाला के बारे में', en: 'About Gaushala' },
    question: { hi: 'यह गौशाला क्या है?', en: 'What is this Gaushala?' },
  },
  {
    id: 'gau-seva-contribute',
    label: { hi: 'गौ सेवा', en: 'Gau Seva' },
    question: { hi: 'मैं गौ सेवा में कैसे सहयोग कर सकता हूँ?', en: 'How can I contribute to Gau Seva?' },
  },
  {
    id: 'how-to-donate',
    label: { hi: 'दान / सहयोग', en: 'Donation' },
    question: { hi: 'गौशाला में दान कैसे करें?', en: 'How can I donate?' },
  },
  {
    id: 'location-address',
    label: { hi: 'स्थान / पता', en: 'Location' },
    question: { hi: 'गौशाला कहाँ स्थित है?', en: 'Where is the Gaushala located?' },
  },
  {
    id: 'seva-activities',
    label: { hi: 'सेवा गतिविधियाँ', en: 'Activities' },
    question: { hi: 'गौशाला में कौन-कौन सी सेवा गतिविधियाँ होती हैं?', en: 'What activities does the Gaushala conduct?' },
  },
  {
    id: 'contact-details',
    label: { hi: 'संपर्क करें', en: 'Contact' },
    question: { hi: 'गौशाला से संपर्क कैसे करें?', en: 'How can I contact the Gaushala?' },
  },
];

interface ChatBubbleMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSourceDTO[];
  suggestions?: string[];
  fallback?: boolean;
  contact?: ChatContactActionDTO | null;
}

interface FailedAttempt {
  text: string;
  errorMessage: string;
}

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `anon-${crypto.randomUUID()}`;
  }
  return `anon-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createInitialMessages(): ChatBubbleMessage[] {
  return [
    {
      id: 'welcome',
      role: 'assistant',
      content: WELCOME_MESSAGE,
    },
  ];
}

export function GaushalaChatWidget() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const dialogTitleId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [messages, setMessages] = useState<ChatBubbleMessage[]>(createInitialMessages);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [failedAttempt, setFailedAttempt] = useState<FailedAttempt | null>(null);
  const [conversationId, setConversationId] = useState<string>(generateSessionId);

  const isOpenRef = useRef(isOpen);
  const isSendingRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const configQuery = useQuery({
    queryKey: ['chat-config'],
    queryFn: api.getChatConfig,
    staleTime: 1000 * 60 * 10,
    retry: false,
  });

  const isEnabled = configQuery.data?.enabled ?? true;
  const quickActions = useMemo(
    () => (configQuery.data?.quickActions?.length ? configQuery.data.quickActions : DEFAULT_QUICK_ACTIONS),
    [configQuery.data?.quickActions],
  );

  // Auto-scroll when messages, typing state, or error state updates
  useEffect(() => {
    if (!isOpen) return;
    const el = messagesEndRef.current;
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, messages, isSending, failedAttempt]);

  // Focus input on open; Escape closes and returns focus to launcher
  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  // Auto-resize textarea smoothly up to 4 lines
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 104)}px`;
  }, [input, isOpen]);

  const sendMessage = useCallback(
    async (rawText: string, options?: { isRetry?: boolean }) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSendingRef.current) return;

      const boundedText = trimmed.slice(0, CHAT_MESSAGE_MAX_LENGTH);
      isSendingRef.current = true;
      setIsSending(true);
      setFailedAttempt(null);

      // Build bounded recent history (excluding welcome greeting) before adding current turn
      const recentHistory: ChatHistoryItem[] = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-CHAT_HISTORY_MAX_ITEMS)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 600) }));

      if (!options?.isRetry) {
        setInput('');
        setMessages((prev) => [
          ...prev,
          { id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, role: 'user', content: boundedText },
        ]);
      }

      try {
        const reply = await api.sendChatMessage({
          message: boundedText,
          language: 'auto',
          conversationId,
          history: recentHistory,
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            content: reply.answer,
            sources: reply.sources,
            suggestions: reply.suggestions,
            fallback: reply.fallback,
            contact: reply.contact ?? null,
          },
        ]);

        if (!isOpenRef.current) {
          setHasUnread(true);
        }
      } catch (err) {
        let errorMessage = t('chatbot.networkError');
        if (err instanceof ApiClientError && err.status === 429) {
          errorMessage = t('chatbot.rateLimitError');
        }
        setFailedAttempt({ text: boundedText, errorMessage });
      } finally {
        isSendingRef.current = false;
        setIsSending(false);
      }
    },
    [conversationId, messages, t],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleReset = () => {
    if (isSending) return;
    setMessages(createInitialMessages());
    setFailedAttempt(null);
    setInput('');
    setConversationId(generateSessionId());
    inputRef.current?.focus();
  };

  const handleNavigateFromChat = () => {
    // Collapse chat on narrow mobile viewports so visitor sees destination page cleanly
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  if (!isEnabled) return null;

  const hasUserMessages = messages.some((m) => m.role === 'user');
  const lastAssistantId = [...messages].reverse().find((m) => m.role === 'assistant')?.id;

  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {/* Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby={dialogTitleId}
          className={clsx(
            'pointer-events-auto fixed flex flex-col overflow-hidden border border-sand bg-ivory shadow-card',
            'inset-2 rounded-xl sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[580px] sm:max-h-[calc(100vh-5rem)] sm:w-[400px]',
          )}
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 border-b border-earth-deep/20 bg-earth-deep px-4 py-3.5 text-ivory">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory p-0.5">
                <img
                  src="/media/legacy/logo.png"
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <h2
                  id={dialogTitleId}
                  className="truncate font-display text-[0.95rem] font-bold leading-tight text-white"
                >
                  {t('chatbot.title')}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ivory/80">
                  <span className="h-2 w-2 rounded-full bg-sage" aria-hidden="true" />
                  <span className="truncate">{t('chatbot.status')}</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {hasUserMessages && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isSending}
                  aria-label={t('chatbot.reset')}
                  title={t('chatbot.reset')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ivory/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  launcherRef.current?.focus();
                }}
                aria-label={t('chatbot.close')}
                title={t('chatbot.close')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ivory/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </header>

          {/* Messages & Quick Actions */}
          <div
            className="flex-1 space-y-4 overflow-y-auto px-4 py-4"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isLatestAssistant = !isUser && msg.id === lastAssistantId && !isSending;

              return (
                <div key={msg.id} className={clsx('flex flex-col', isUser ? 'items-end' : 'items-start')}>
                  <div
                    className={clsx(
                      'max-w-[88%] rounded-xl px-3.5 py-2.5 text-[0.9rem] leading-relaxed whitespace-pre-line break-words',
                      isUser
                        ? 'rounded-br-sm bg-earth-deep text-ivory'
                        : msg.fallback
                          ? 'rounded-bl-sm border border-saffron/35 bg-saffron-soft/55 text-earth-deep'
                          : 'rounded-bl-sm border border-sand bg-white text-earth shadow-soft',
                    )}
                  >
                    {msg.content}

                    {/* Verified Source Links */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-sand/80 pt-2">
                        <span className="text-[11px] font-semibold text-earth-muted">
                          {t('chatbot.sourcesLabel')}:
                        </span>
                        {msg.sources.map((src) => (
                          <Link
                            key={`${msg.id}-${src.url}`}
                            to={src.url}
                            onClick={handleNavigateFromChat}
                            className="inline-flex items-center gap-1 rounded border border-sand bg-ivory px-2 py-0.5 text-[11px] font-medium text-saffron-dark transition-colors hover:border-saffron hover:bg-saffron-soft"
                          >
                            <span>{src.title}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* Verified Direct Human Contact Strip */}
                    {!isUser && msg.contact && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-sand/80 pt-2">
                        <Link
                          to={msg.contact.contactUrl}
                          onClick={handleNavigateFromChat}
                          className="inline-flex items-center gap-1 rounded bg-earth px-2.5 py-1 text-[11px] font-semibold text-ivory transition-colors hover:bg-earth-deep"
                        >
                          {t('chatbot.contactPage')}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        {msg.contact.phone && (
                          <a
                            href={`tel:${msg.contact.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 rounded border border-sand bg-white px-2.5 py-1 text-[11px] font-semibold text-earth transition-colors hover:border-saffron hover:text-saffron-dark"
                          >
                            <Phone className="h-3 w-3 text-saffron-dark" />
                            {msg.contact.phone}
                          </a>
                        )}
                        {msg.contact.whatsappUrl && (
                          <a
                            href={msg.contact.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded border border-sage/40 bg-sage-soft px-2.5 py-1 text-[11px] font-semibold text-sage-dark transition-colors hover:bg-sage/20"
                          >
                            {t('chatbot.whatsapp')}
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Suggested Follow-Up Chips (on latest assistant turn) */}
                  {isLatestAssistant && msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-2 flex max-w-[92%] flex-wrap gap-1.5">
                      {msg.suggestions.map((suggestion) => (
                        <button
                          key={`${msg.id}-${suggestion}`}
                          type="button"
                          onClick={() => void sendMessage(suggestion)}
                          className="rounded-full border border-sand bg-cream/90 px-3 py-1 text-left text-xs font-medium text-earth transition-colors hover:border-saffron hover:bg-saffron-soft hover:text-earth-deep cursor-pointer"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Initial Quick Actions Grid (always visible right under welcome message) */}
            {!hasUserMessages && !isSending && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-earth-muted">
                  {t('chatbot.quickTopics')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => void sendMessage(tLoc(action.question, lang))}
                      className="rounded-lg border border-sand bg-white px-3 py-1.5 text-xs font-semibold text-earth transition-colors hover:border-saffron hover:bg-saffron-soft hover:text-earth-deep cursor-pointer"
                    >
                      {tLoc(action.label, lang)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Typing Indicator */}
            {isSending && (
              <div className="flex items-start" role="status" aria-label={t('chatbot.typing')}>
                <div className="inline-flex items-center gap-2 rounded-xl rounded-bl-sm border border-sand bg-white px-3.5 py-2.5 text-xs text-earth-muted shadow-soft">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-saffron [animation-delay:-0.25s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-saffron [animation-delay:-0.12s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-saffron" />
                  </span>
                  <span>{t('chatbot.typing')}</span>
                </div>
              </div>
            )}

            {/* Network / API Error State with Retry */}
            {failedAttempt && !isSending && (
              <div
                role="alert"
                className="rounded-lg border border-terracotta/30 bg-terracotta/10 p-3 text-xs text-earth-deep"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                  <div className="space-y-2">
                    <p className="leading-relaxed">{failedAttempt.errorMessage}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void sendMessage(failedAttempt.text, { isRetry: true })}
                        className="inline-flex items-center gap-1.5 rounded bg-earth px-2.5 py-1 font-semibold text-ivory transition-colors hover:bg-earth-deep cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        {t('chatbot.retry')}
                      </button>
                      <Link
                        to="/contact"
                        onClick={handleNavigateFromChat}
                        className="inline-flex items-center gap-1 font-semibold text-saffron-dark hover:underline"
                      >
                        {t('chatbot.contactPage')}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="border-t border-sand bg-white px-3 py-2.5"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={CHAT_MESSAGE_MAX_LENGTH}
                disabled={isSending}
                aria-label={t('chatbot.inputLabel')}
                placeholder={t('chatbot.placeholder')}
                className="max-h-26 min-h-[40px] flex-1 resize-none rounded-lg border border-sand bg-ivory/70 px-3 py-2 text-sm text-earth-deep placeholder:text-earth-muted/70 focus:border-saffron focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label={t('chatbot.send')}
                title={t('chatbot.send')}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-saffron text-white transition-colors hover:bg-saffron-dark disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5 text-[10px] text-earth-muted">
              <span>{t('chatbot.disclaimer')}</span>
              {input.length > 380 && (
                <span className={clsx(input.length >= CHAT_MESSAGE_MAX_LENGTH && 'font-semibold text-terracotta')}>
                  {input.length}/{CHAT_MESSAGE_MAX_LENGTH}
                </span>
              )}
            </div>
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => {
            setIsOpen(true);
            setHasUnread(false);
          }}
          aria-label={t('chatbot.launcherLabel')}
          aria-expanded={isOpen}
          className={clsx(
            'pointer-events-auto fixed bottom-4 right-4 sm:bottom-6 sm:right-6',
            'inline-flex items-center gap-2.5 rounded-full border border-saffron/40 bg-earth-deep text-ivory shadow-card',
            'h-13 w-13 justify-center sm:h-12 sm:w-auto sm:px-4',
            'transition-transform duration-200 hover:scale-[1.03] hover:bg-earth active:scale-[0.98] cursor-pointer',
          )}
        >
          <span className="relative flex items-center justify-center">
            <MessageCircle className="h-5 w-5 text-saffron" />
            {hasUnread && (
              <span
                className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-earth-deep bg-sage"
                aria-hidden="true"
              />
            )}
          </span>
          <span className="hidden text-sm font-semibold tracking-tight sm:inline">
            {t('chatbot.launcherShort')}
          </span>
        </button>
      )}
    </div>
  );
}
