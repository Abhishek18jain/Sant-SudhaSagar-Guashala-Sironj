import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Languages                                                           */
/* ------------------------------------------------------------------ */
export const LANGS = ['hi', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'hi';

/**
 * Validation messages are i18n KEYS (translated on the client under `validation.*`).
 * This keeps server and client messages identical and translatable.
 */
export const V = {
  required: 'required',
  tooShort: 'tooShort',
  tooLong: 'tooLong',
  invalid: 'invalid',
  invalidEmail: 'invalidEmail',
  invalidPhone: 'invalidPhone',
  invalidUrl: 'invalidUrl',
  invalidSlug: 'invalidSlug',
  passwordWeak: 'passwordWeak',
  passwordMismatch: 'passwordMismatch',
  oneLanguageRequired: 'oneLanguageRequired',
} as const;

const text = (max: number) => z.string().trim().max(max, V.tooLong);

/** A bilingual string. Both languages optional. */
export const loc = (max = 500) =>
  z.object({ hi: text(max), en: text(max) });

/** A bilingual string where at least one language must be filled. */
export const locRequired = (max = 500) =>
  loc(max).refine((v) => v.hi.length > 0 || v.en.length > 0, {
    message: V.oneLanguageRequired,
    path: ['hi'],
  });

export type LocalizedString = { hi: string; en: string };
export const emptyLoc = (): LocalizedString => ({ hi: '', en: '' });

/** Pick a language with graceful fallback to the other language. */
export function pickLang(value: Partial<LocalizedString> | null | undefined, lang: Lang): string {
  if (!value) return '';
  const primary = value[lang]?.trim();
  if (primary) return primary;
  const other = value[lang === 'hi' ? 'en' : 'hi']?.trim();
  return other ?? '';
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */
export const MEDIA_PROVIDERS = ['cloudinary', 'local', 'static', 'external'] as const;
export type MediaProvider = (typeof MEDIA_PROVIDERS)[number];

export const mediaAssetSchema = z.object({
  url: z.string().trim().min(1, V.required).max(2000, V.tooLong),
  publicId: z.string().trim().max(500).optional().default(''),
  provider: z.enum(MEDIA_PROVIDERS),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt: loc(200).optional(),
  /** true only for assets uploaded by the new platform (safe to destroy on delete). */
  managed: z.boolean().optional(),
});
export type MediaAsset = z.input<typeof mediaAssetSchema>;

const phone = z
  .string()
  .trim()
  .regex(/^[+\d][\d\s-]{6,18}$/, V.invalidPhone);
const optionalPhone = z.union([z.literal(''), phone]);
const url = z.union([z.literal(''), z.string().trim().url(V.invalidUrl).max(500, V.tooLong)]);
const email = z.union([z.literal(''), z.string().trim().email(V.invalidEmail).max(200, V.tooLong)]);

/* ------------------------------------------------------------------ */
/* Posts (blog)                                                        */
/* ------------------------------------------------------------------ */
export const POST_STATUS = ['draft', 'published'] as const;
export type PostStatus = (typeof POST_STATUS)[number];

export const slugSchema = z
  .string()
  .trim()
  .max(120, V.tooLong)
  .regex(/^[\p{L}\p{N}\p{M}]+(?:-[\p{L}\p{N}\p{M}]+)*$/u, V.invalidSlug);

export const postInputSchema = z.object({
  title: locRequired(200),
  slug: z.union([z.literal(''), slugSchema]),
  excerpt: loc(500),
  content: loc(200_000),
  coverImage: mediaAssetSchema.nullable(),
  status: z.enum(POST_STATUS),
  seo: z.object({ title: loc(80), description: loc(200) }),
});
export type PostInput = z.input<typeof postInputSchema>;

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  q: z.string().trim().max(100).optional(),
});

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */
export const GALLERY_CATEGORIES = ['shelter', 'care', 'feeding', 'campaigns', 'events', 'team', 'other'] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const galleryUpdateSchema = z.object({
  title: loc(150),
  description: loc(600),
  category: z.enum(GALLERY_CATEGORIES),
  featured: z.boolean(),
  order: z.number().int().min(0).max(100_000),
});
export type GalleryUpdateInput = z.input<typeof galleryUpdateSchema>;

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */
export const teamMemberInputSchema = z.object({
  name: locRequired(120),
  designation: loc(120),
  photo: mediaAssetSchema.nullable(),
  /** CSS object-position, preserved from the legacy site (e.g. "center 25%"). */
  photoPosition: z
    .string()
    .trim()
    .max(40)
    .regex(/^[a-z0-9%.\s]*$/i, V.invalid),
  order: z.number().int().min(0).max(10_000),
  active: z.boolean(),
});
export type TeamMemberInput = z.input<typeof teamMemberInputSchema>;

/* ------------------------------------------------------------------ */
/* Website content (one document per key)                              */
/* ------------------------------------------------------------------ */
const titledText = z.object({ title: loc(200), body: loc(10_000) });
const heroBlock = z.object({ title: loc(200), subtitle: loc(600), image: mediaAssetSchema.nullable() });
export const HELP_LINKS = ['donate', 'contact', 'volunteer', 'seva', 'gallery'] as const;

export const homeContentSchema = z.object({
  hero: z.object({
    eyebrow: loc(120),
    title: loc(200),
    subtitle: loc(600),
    image: mediaAssetSchema.nullable(),
  }),
  intro: titledText,
  stats: z.object({
    visible: z.boolean(),
    note: loc(300),
    items: z.array(z.object({ value: text(20), label: loc(120) })).max(6),
  }),
  helpWays: z.object({
    title: loc(200),
    items: z
      .array(z.object({ title: loc(120), body: loc(400), link: z.enum(HELP_LINKS) }))
      .max(8),
  }),
  ctaBand: titledText,
});

export const aboutContentSchema = z.object({
  hero: heroBlock,
  intro: titledText,
  story: titledText,
  values: z.object({ title: loc(200), items: z.array(z.object({ title: loc(120), body: loc(500) })).max(8) }),
  reasons: z.object({ title: loc(200), items: z.array(z.object({ title: loc(120), body: loc(500) })).max(8) }),
  photos: z.object({ caption: loc(300), images: z.array(mediaAssetSchema).max(12) }),
});

export const missionContentSchema = z.object({
  hero: heroBlock,
  intro: titledText,
  points: z.object({ title: loc(200), items: z.array(z.object({ title: loc(160), body: loc(600) })).max(12) }),
  whyGauSeva: z.object({
    title: loc(200),
    body: loc(4000),
    quote: z.object({ text: loc(300), meaning: loc(300) }),
    points: z.array(loc(300)).max(12),
  }),
});

export const sevaContentSchema = z.object({
  hero: heroBlock,
  activities: z
    .array(z.object({ title: loc(160), body: loc(1500), image: mediaAssetSchema.nullable() }))
    .max(20),
});

export const contactContentSchema = z.object({
  address: loc(500),
  phones: z.array(z.object({ label: loc(120), number: phone })).max(8),
  email,
  hours: loc(200),
  /** Only a Google Maps *embed* URL is accepted. Empty = map hidden. */
  mapEmbedUrl: z.union([
    z.literal(''),
    z.string().trim().max(2000).regex(/^https:\/\/(www\.)?google\.com\/maps\/embed\?/, V.invalidUrl),
  ]),
});

export const donationContentSchema = z.object({
  intro: titledText,
  bank: z.object({
    bankName: loc(200),
    accountName: loc(300),
    accountNumber: z.string().trim().max(40, V.tooLong),
    ifsc: z.union([z.literal(''), z.string().trim().toUpperCase().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, V.invalid)]),
    branch: loc(200),
  }),
  instructions: z.array(loc(500)).max(10),
  contacts: z.array(z.object({ name: loc(120), phone })).max(8),
  whatsapp: z.object({ qr: mediaAssetSchema.nullable(), link: url, label: loc(200) }),
  /** Only filled by the admin with a REAL UPI QR / ID. Empty = not displayed. */
  upi: z.object({ qr: mediaAssetSchema.nullable(), id: z.string().trim().max(100, V.tooLong) }),
});

export const socialContentSchema = z.object({
  facebook: url,
  instagram: url,
  whatsappGroup: url,
  youtube: url,
});

export const privacyContentSchema = z.object({
  title: loc(200),
  body: loc(50_000),
});

export const contentSchemas = {
  home: homeContentSchema,
  about: aboutContentSchema,
  mission: missionContentSchema,
  seva: sevaContentSchema,
  contact: contactContentSchema,
  donation: donationContentSchema,
  social: socialContentSchema,
  privacy: privacyContentSchema,
} as const;
export type ContentKey = keyof typeof contentSchemas;
export const CONTENT_KEYS = Object.keys(contentSchemas) as ContentKey[];
export type ContentMap = { [K in ContentKey]: z.input<(typeof contentSchemas)[K]> };
export type HomeContent = ContentMap['home'];
export type AboutContent = ContentMap['about'];
export type MissionContent = ContentMap['mission'];
export type SevaContent = ContentMap['seva'];
export type ContactContent = ContentMap['contact'];
export type DonationContent = ContentMap['donation'];
export type SocialContent = ContentMap['social'];
export type PrivacyContent = ContentMap['privacy'];

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */
export const settingsSchema = z.object({
  siteName: locRequired(150),
  tagline: loc(200),
  defaultLanguage: z.enum(LANGS),
  metaDescription: loc(200),
  ogImage: mediaAssetSchema.nullable(),
});
export type SiteSettings = z.input<typeof settingsSchema>;

/* ------------------------------------------------------------------ */
/* Contact inquiries                                                   */
/* ------------------------------------------------------------------ */
export const CONTACT_SUBJECTS = ['general', 'donation', 'volunteer', 'visit', 'other'] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const contactInputSchema = z
  .object({
    name: z.string().trim().min(2, V.tooShort).max(100, V.tooLong),
    phone: optionalPhone,
    email,
    subject: z.enum(CONTACT_SUBJECTS),
    message: z.string().trim().min(10, V.tooShort).max(3000, V.tooLong),
    /** Honeypot: must stay empty. */
    website: z.string().max(0, V.invalid).optional(),
    /** Epoch ms when the form was rendered (bot timing check). */
    startedAt: z.number().int().optional(),
  })
  .refine((v) => v.phone !== '' || v.email !== '', { message: V.required, path: ['phone'] });
export type ContactInput = z.input<typeof contactInputSchema>;

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */
export const loginSchema = z.object({
  username: z.string().trim().min(1, V.required).max(200, V.tooLong),
  password: z.string().min(1, V.required).max(200, V.tooLong),
});
export type LoginInput = z.input<typeof loginSchema>;

export const PASSWORD_MIN = 12;
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN, V.passwordWeak)
  .max(200, V.tooLong)
  .refine((p) => /[a-zA-Z]/.test(p) && /\d/.test(p), V.passwordWeak);

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, V.required).max(200),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, V.required),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { message: V.passwordMismatch, path: ['confirmPassword'] });
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

export const profileSchema = z.object({
  displayName: z.string().trim().min(2, V.tooShort).max(100, V.tooLong),
  email,
});
export type ProfileInput = z.input<typeof profileSchema>;

/* ------------------------------------------------------------------ */
/* API envelope & DTOs                                                 */
/* ------------------------------------------------------------------ */
export interface PageMeta { page: number; limit: number; total: number; totalPages: number }
export interface ApiSuccess<T> { success: true; data: T; meta?: PageMeta }
export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: { path: string; message: string }[] };
}

export interface PostDTO {
  _id: string;
  title: LocalizedString;
  slug: string;
  excerpt: LocalizedString;
  content: LocalizedString;
  coverImage: MediaAsset | null;
  status: PostStatus;
  seo: { title: LocalizedString; description: LocalizedString };
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  legacyId?: string;
}

export interface GalleryImageDTO {
  _id: string;
  image: MediaAsset;
  title: LocalizedString;
  description: LocalizedString;
  category: GalleryCategory;
  featured: boolean;
  order: number;
  createdAt: string;
}

export interface TeamMemberDTO extends Omit<TeamMemberInput, 'photo'> {
  _id: string;
  photo: MediaAsset | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessageDTO {
  _id: string;
  name: string;
  phone: string;
  email: string;
  subject: ContactSubject;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AdminDTO {
  _id: string;
  username: string;
  displayName: string;
  email: string;
  lastLoginAt: string | null;
}

export interface ActivityDTO {
  _id: string;
  action: 'create' | 'update' | 'delete' | 'login' | 'password';
  entity: 'post' | 'gallery' | 'team' | 'content' | 'settings' | 'message' | 'admin';
  label: string;
  createdAt: string;
}

export interface DashboardDTO {
  counts: {
    posts: number;
    publishedPosts: number;
    draftPosts: number;
    gallery: number;
    team: number;
    messages: number;
    unreadMessages: number;
  };
  recentActivity: ActivityDTO[];
}

export interface PublicSiteDTO {
  settings: SiteSettings;
  contact: ContactContent;
  social: SocialContent;
}

/* ------------------------------------------------------------------ */
/* Gaushala Seva Assistant (Hybrid AI Chatbot)                         */
/* ------------------------------------------------------------------ */
export const CHAT_LANGUAGES = ['hi', 'en', 'hinglish'] as const;
export type ChatLanguage = (typeof CHAT_LANGUAGES)[number];

export const CHAT_REQUEST_LANGUAGES = ['auto', 'hi', 'en', 'hinglish'] as const;
export type ChatRequestLanguage = (typeof CHAT_REQUEST_LANGUAGES)[number];

export const CHAT_MESSAGE_MAX_LENGTH = 500;
export const CHAT_HISTORY_MAX_ITEMS = 6;

export const chatHistoryItemSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1, V.required).max(600, V.tooLong),
});
export type ChatHistoryItem = z.infer<typeof chatHistoryItemSchema>;

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, V.required).max(CHAT_MESSAGE_MAX_LENGTH, V.tooLong),
  language: z.enum(CHAT_REQUEST_LANGUAGES).optional().default('auto'),
  conversationId: z
    .string()
    .trim()
    .max(80, V.tooLong)
    .regex(/^[a-zA-Z0-9_-]*$/, V.invalid)
    .optional(),
  history: z.array(chatHistoryItemSchema).max(CHAT_HISTORY_MAX_ITEMS).optional().default([]),
});
export type ChatRequestInput = z.input<typeof chatRequestSchema>;
export type ChatRequestParsed = z.infer<typeof chatRequestSchema>;

export interface ChatSourceDTO {
  title: string;
  url: string;
}

export interface ChatContactActionDTO {
  contactUrl: string;
  donateUrl?: string;
  phone?: string;
  whatsappUrl?: string;
  email?: string;
}

export type ChatMode = 'faq' | 'ai' | 'fallback' | 'provider_unavailable';

export interface ChatResponseDTO {
  answer: string;
  language: ChatLanguage;
  mode: ChatMode;
  sources: ChatSourceDTO[];
  suggestions: string[];
  fallback: boolean;
  contact?: ChatContactActionDTO | null;
}

export interface ChatQuickActionDTO {
  id: string;
  label: LocalizedString;
  question: LocalizedString;
}

export interface ChatConfigDTO {
  enabled: boolean;
  aiConfigured: boolean;
  assistantName: LocalizedString;
  quickActions: ChatQuickActionDTO[];
}
