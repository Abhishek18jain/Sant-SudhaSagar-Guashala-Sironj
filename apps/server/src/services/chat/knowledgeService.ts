import mongoose from 'mongoose';
import {
  CONTENT_KEYS,
  type ContentKey,
  type ContentMap,
  type GalleryCategory,
  type LocalizedString,
  type PostStatus,
  type SiteSettings,
} from '@jeevdaya/shared';
import { Content } from '../../models/Content.js';
import { GalleryImage } from '../../models/GalleryImage.js';
import { Post } from '../../models/Post.js';
import { Settings } from '../../models/Settings.js';
import { TeamMember } from '../../models/TeamMember.js';
import { stripHtml } from '../../utils/sanitize.js';
import { DEFAULT_CONTENT, DEFAULT_SETTINGS } from '../seedData.js';
import { normalizeChatText, tokenizeText } from './languageDetector.js';

export type KnowledgeCategory =
  | 'about'
  | 'mission'
  | 'seva'
  | 'donation'
  | 'contact'
  | 'team'
  | 'blog'
  | 'gallery'
  | 'privacy';

export interface KnowledgeDocument {
  id: string;
  title: string;
  titleHi: string;
  titleEn: string;
  content: string;
  sourceUrl: string;
  category: KnowledgeCategory;
  language: 'hi' | 'en' | 'bilingual';
  updatedAt: string;
}

export interface RetrievedDocument {
  document: KnowledgeDocument;
  excerpt: string;
  score: number;
}

export interface PublicPostRecord {
  _id?: unknown;
  title: LocalizedString;
  slug: string;
  excerpt?: LocalizedString;
  content?: LocalizedString;
  status: PostStatus;
  publishedAt?: Date | string | null;
  updatedAt?: Date | string;
}

export interface PublicTeamRecord {
  name: LocalizedString;
  designation: LocalizedString;
  active: boolean;
  order?: number;
  updatedAt?: Date | string;
}

export interface PublicGalleryRecord {
  title?: LocalizedString;
  description?: LocalizedString;
  category: GalleryCategory;
  updatedAt?: Date | string;
}

export interface PublicDataSnapshot {
  settings: SiteSettings;
  contents: ContentMap;
  posts: PublicPostRecord[];
  team: PublicTeamRecord[];
  gallery: PublicGalleryRecord[];
  fetchedAt: string;
}

const CACHE_TTL_MS = 5 * 60 * 1000;

interface KnowledgeCache {
  snapshot: PublicDataSnapshot;
  documents: KnowledgeDocument[];
  expiresAt: number;
}

let cache: KnowledgeCache | null = null;

/** Call after admin updates published content, blogs, team, gallery, or settings. */
export function invalidateKnowledgeCache(): void {
  cache = null;
}

function joinLoc(val?: Partial<LocalizedString> | null): string {
  if (!val) return '';
  const hi = val.hi?.trim() ?? '';
  const en = val.en?.trim() ?? '';
  if (hi && en && hi !== en) return `${hi}\n${en}`;
  return hi || en;
}

function cleanText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function toIso(d?: Date | string | null, fallback = new Date().toISOString()): string {
  if (!d) return fallback;
  const date = typeof d === 'string' ? new Date(d) : d;
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
}

/**
 * Pure builder: normalizes ONLY verified public website records into searchable documents.
 * Defensively ignores unpublished posts, inactive team members, and hidden home statistics.
 */
export function buildKnowledgeDocuments(snapshot: PublicDataSnapshot): KnowledgeDocument[] {
  const docs: KnowledgeDocument[] = [];
  const updatedAt = snapshot.fetchedAt;
  const { settings, contents } = snapshot;

  // 1. Home & Ways to Help
  const homeParts: string[] = [
    joinLoc(settings.siteName),
    joinLoc(settings.tagline),
    joinLoc(settings.metaDescription),
    joinLoc(contents.home.hero.eyebrow),
    joinLoc(contents.home.hero.title),
    joinLoc(contents.home.hero.subtitle),
    joinLoc(contents.home.intro.title),
    joinLoc(contents.home.intro.body),
    joinLoc(contents.home.helpWays.title),
    ...contents.home.helpWays.items.map((item) => `${joinLoc(item.title)}: ${joinLoc(item.body)}`),
  ];

  // Respect trustee verification gate: only index home.stats if explicitly visible
  if (contents.home.stats.visible && contents.home.stats.items.length > 0) {
    homeParts.push(
      contents.home.stats.items.map((s) => `${s.value} — ${joinLoc(s.label)}`).join('; '),
    );
  }

  docs.push({
    id: 'page-home',
    title: 'Sant Sudhasagar Gaushala — Overview & Ways to Help',
    titleHi: 'संत सुधासागर गौशाला — परिचय एवं सहयोग के तरीके',
    titleEn: 'Sant Sudhasagar Gaushala — Overview & Ways to Help',
    content: homeParts.filter(Boolean).join('\n'),
    sourceUrl: '/',
    category: 'about',
    language: 'bilingual',
    updatedAt,
  });

  // 2. About Page
  const aboutParts: string[] = [
    joinLoc(contents.about.hero.title),
    joinLoc(contents.about.hero.subtitle),
    joinLoc(contents.about.intro.title),
    joinLoc(contents.about.intro.body),
    joinLoc(contents.about.story.title),
    joinLoc(contents.about.story.body),
    joinLoc(contents.about.values.title),
    ...contents.about.values.items.map((v) => `${joinLoc(v.title)}: ${joinLoc(v.body)}`),
    joinLoc(contents.about.reasons.title),
    ...contents.about.reasons.items.map((r) => `${joinLoc(r.title)}: ${joinLoc(r.body)}`),
  ];
  docs.push({
    id: 'page-about',
    title: 'About Sant Sudhasagar Gaushala',
    titleHi: 'गौशाला का परिचय एवं इतिहास',
    titleEn: 'About Sant Sudhasagar Gaushala',
    content: aboutParts.filter(Boolean).join('\n'),
    sourceUrl: '/about',
    category: 'about',
    language: 'bilingual',
    updatedAt,
  });

  // 3. Jeev Daya / Mission
  const missionParts: string[] = [
    joinLoc(contents.mission.hero.title),
    joinLoc(contents.mission.hero.subtitle),
    joinLoc(contents.mission.intro.title),
    joinLoc(contents.mission.intro.body),
    joinLoc(contents.mission.points.title),
    ...contents.mission.points.items.map((p) => `${joinLoc(p.title)}: ${joinLoc(p.body)}`),
    joinLoc(contents.mission.whyGauSeva.title),
    joinLoc(contents.mission.whyGauSeva.body),
    `${joinLoc(contents.mission.whyGauSeva.quote.text)} — ${joinLoc(contents.mission.whyGauSeva.quote.meaning)}`,
    ...contents.mission.whyGauSeva.points.map((pt) => joinLoc(pt)),
  ];
  docs.push({
    id: 'page-mission',
    title: 'Jeev Daya & Our Mission',
    titleHi: 'जीवदया एवं हमारा मिशन',
    titleEn: 'Jeev Daya & Our Mission',
    content: missionParts.filter(Boolean).join('\n'),
    sourceUrl: '/mission',
    category: 'mission',
    language: 'bilingual',
    updatedAt,
  });

  // 4. Seva Activities
  const sevaParts: string[] = [
    joinLoc(contents.seva.hero.title),
    joinLoc(contents.seva.hero.subtitle),
    ...contents.seva.activities.map((act) => `${joinLoc(act.title)}: ${joinLoc(act.body)}`),
  ];
  docs.push({
    id: 'page-seva',
    title: 'Our Seva Activities',
    titleHi: 'हमारी सेवाएँ एवं गतिविधियाँ',
    titleEn: 'Our Seva Activities',
    content: sevaParts.filter(Boolean).join('\n'),
    sourceUrl: '/seva',
    category: 'seva',
    language: 'bilingual',
    updatedAt,
  });

  // 5. Donation Information
  const bank = contents.donation.bank;
  const donationParts: string[] = [
    joinLoc(contents.donation.intro.title),
    joinLoc(contents.donation.intro.body),
    `Bank Name / बैंक का नाम: ${joinLoc(bank.bankName)}`,
    `Account Name / खाता धारक: ${joinLoc(bank.accountName)}`,
    bank.accountNumber ? `Account Number / खाता संख्या: ${bank.accountNumber}` : '',
    bank.ifsc ? `IFSC Code / आईएफएससी कोड: ${bank.ifsc}` : '',
    `Branch / शाखा: ${joinLoc(bank.branch)}`,
    ...contents.donation.instructions.map((ins) => joinLoc(ins)),
    ...contents.donation.contacts.map((c) => `${joinLoc(c.name)}: ${c.phone}`),
    contents.donation.whatsapp.link
      ? `WhatsApp contact: ${contents.donation.whatsapp.link} (${joinLoc(contents.donation.whatsapp.label)})`
      : '',
    contents.donation.upi.id
      ? `Official UPI ID: ${contents.donation.upi.id}`
      : 'Note: No UPI payment ID is currently listed on the website; donations are accepted via direct bank transfer (NEFT/IMPS/RTGS).',
  ];
  docs.push({
    id: 'page-donate',
    title: 'Official Donation Details',
    titleHi: 'आधिकारिक सहयोग एवं दान विवरण',
    titleEn: 'Official Donation Details',
    content: donationParts.filter(Boolean).join('\n'),
    sourceUrl: '/donate',
    category: 'donation',
    language: 'bilingual',
    updatedAt,
  });

  // 6. Contact & Location
  const contactParts: string[] = [
    `Address / पता: ${joinLoc(contents.contact.address)}`,
    `Visiting Hours / दर्शन समय: ${joinLoc(contents.contact.hours)}`,
    ...contents.contact.phones.map((p) => `${joinLoc(p.label)}: ${p.number}`),
    contents.contact.email ? `Email / ईमेल: ${contents.contact.email}` : '',
    contents.social.facebook ? `Facebook: ${contents.social.facebook}` : '',
    contents.social.instagram ? `Instagram: ${contents.social.instagram}` : '',
    contents.social.whatsappGroup ? `WhatsApp Community: ${contents.social.whatsappGroup}` : '',
  ];
  docs.push({
    id: 'page-contact',
    title: 'Contact & Location Details',
    titleHi: 'संपर्क एवं स्थान विवरण',
    titleEn: 'Contact & Location Details',
    content: contactParts.filter(Boolean).join('\n'),
    sourceUrl: '/contact',
    category: 'contact',
    language: 'bilingual',
    updatedAt,
  });

  // 7. Privacy Policy
  docs.push({
    id: 'page-privacy',
    title: 'Privacy Policy',
    titleHi: contents.privacy.title.hi || 'गोपनीयता नीति',
    titleEn: contents.privacy.title.en || 'Privacy Policy',
    content: `${joinLoc(contents.privacy.title)}\n${joinLoc(contents.privacy.body)}`,
    sourceUrl: '/privacy',
    category: 'privacy',
    language: 'bilingual',
    updatedAt,
  });

  // 8. Public Active Team Members ONLY
  const activeTeam = snapshot.team.filter((m) => m.active === true);
  if (activeTeam.length > 0) {
    const teamLines = activeTeam.map((m) => {
      const name = joinLoc(m.name).replace(/\n/g, ' / ');
      const role = joinLoc(m.designation).replace(/\n/g, ' / ');
      return role ? `${name} — ${role}` : name;
    });
    docs.push({
      id: 'page-team',
      title: 'Committee & Gau Sevak Team',
      titleHi: 'प्रबंध समिति एवं गौसेवक टीम',
      titleEn: 'Committee & Gau Sevak Team',
      content: `Sant Sudhasagar Gaushala Committee & Volunteers (${activeTeam.length} listed members):\n${teamLines.join('\n')}`,
      sourceUrl: '/team',
      category: 'team',
      language: 'bilingual',
      updatedAt: toIso(activeTeam[0]?.updatedAt, updatedAt),
    });
  }

  // 9. Published Blogs ONLY (strictly excludes draft/unpublished)
  for (const post of snapshot.posts) {
    if (post.status !== 'published') continue;
    const titleHi = post.title.hi?.trim() || post.title.en?.trim() || post.slug;
    const titleEn = post.title.en?.trim() || post.title.hi?.trim() || post.slug;
    const bodyHi = stripHtml(post.content?.hi ?? '');
    const bodyEn = stripHtml(post.content?.en ?? '');
    const text = [
      joinLoc(post.title),
      joinLoc(post.excerpt),
      bodyHi,
      bodyEn,
    ]
      .filter(Boolean)
      .join('\n');

    if (!text.trim()) continue;
    docs.push({
      id: `blog-${post.slug}`,
      title: titleEn,
      titleHi,
      titleEn,
      content: text,
      sourceUrl: `/blog/${post.slug}`,
      category: 'blog',
      language: bodyHi && bodyEn ? 'bilingual' : bodyHi ? 'hi' : 'en',
      updatedAt: toIso(post.updatedAt ?? post.publishedAt, updatedAt),
    });
  }

  // 10. Public Gallery Highlights (grouped summary so we don't bloat retrieval)
  const galleryCaptions = snapshot.gallery
    .map((g) => {
      const t = joinLoc(g.title).replace(/\n/g, ' / ');
      const d = joinLoc(g.description).replace(/\n/g, ' / ');
      return cleanText([g.category, t, d].filter(Boolean).join(': '));
    })
    .filter(Boolean);

  if (galleryCaptions.length > 0) {
    docs.push({
      id: 'page-gallery',
      title: 'Photo Gallery & Field Activities',
      titleHi: 'गैलरी एवं सेवा छायाचित्र',
      titleEn: 'Photo Gallery & Field Activities',
      content: `Publicly shared Gaushala photo highlights:\n${galleryCaptions.slice(0, 30).join('\n')}`,
      sourceUrl: '/gallery',
      category: 'gallery',
      language: 'bilingual',
      updatedAt,
    });
  }

  return docs;
}

/** Loads public data snapshot from MongoDB (or verified defaults if DB disconnected). */
export async function loadPublicSnapshot(): Promise<PublicDataSnapshot> {
  const now = new Date().toISOString();

  if (mongoose.connection.readyState !== 1) {
    return {
      settings: DEFAULT_SETTINGS,
      contents: DEFAULT_CONTENT,
      posts: [],
      team: [],
      gallery: [],
      fetchedAt: now,
    };
  }

  const [settingsDoc, contentDocs, publishedPosts, activeTeam, galleryDocs] = await Promise.all([
    Settings.findOne({ key: 'site' }).lean(),
    Content.find().lean(),
    Post.find({ status: 'published' })
      .select('title slug excerpt content status publishedAt updatedAt')
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(50)
      .lean(),
    TeamMember.find({ active: true })
      .select('name designation active order updatedAt')
      .sort({ order: 1, createdAt: 1 })
      .limit(100)
      .lean(),
    GalleryImage.find()
      .select('title description category updatedAt')
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .limit(40)
      .lean(),
  ]);

  const settings: SiteSettings = settingsDoc
    ? {
        siteName: settingsDoc.siteName,
        tagline: settingsDoc.tagline,
        defaultLanguage: settingsDoc.defaultLanguage,
        metaDescription: settingsDoc.metaDescription,
        ogImage: settingsDoc.ogImage,
      }
    : DEFAULT_SETTINGS;

  const byKey = new Map(contentDocs.map((d) => [d.key, d.data]));
  const contents = Object.fromEntries(
    CONTENT_KEYS.map((k: ContentKey) => [k, byKey.get(k) ?? DEFAULT_CONTENT[k]]),
  ) as ContentMap;

  return {
    settings,
    contents,
    posts: publishedPosts as PublicPostRecord[],
    team: activeTeam as PublicTeamRecord[],
    gallery: galleryDocs as PublicGalleryRecord[],
    fetchedAt: now,
  };
}

export async function getPublicKnowledge(): Promise<{
  snapshot: PublicDataSnapshot;
  documents: KnowledgeDocument[];
}> {
  if (cache && cache.expiresAt > Date.now()) {
    return { snapshot: cache.snapshot, documents: cache.documents };
  }
  const snapshot = await loadPublicSnapshot();
  const documents = buildKnowledgeDocuments(snapshot);
  cache = {
    snapshot,
    documents,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };
  return { snapshot, documents };
}

/* ------------------------------------------------------------------ */
/* Lightweight Bilingual Keyword Retrieval (No Vector DB Required)     */
/* ------------------------------------------------------------------ */

const STOP_WORDS = new Set([
  // English
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am',
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'they', 'their', 'it', 'its', 'this', 'that', 'these', 'those',
  'to', 'of', 'in', 'on', 'at', 'for', 'from', 'with', 'by', 'as', 'into', 'about', 'or', 'and', 'but', 'if',
  'what', 'where', 'when', 'who', 'why', 'how', 'which', 'can', 'could', 'would', 'should', 'do', 'does', 'did',
  'please', 'tell', 'give', 'know', 'want', 'need', 'get', 'have', 'has', 'had', 'there', 'here', 'any', 'some',
  // Hinglish
  'kya', 'kaise', 'kahan', 'kab', 'kaun', 'kyon', 'kyu', 'hai', 'hain', 'hoon', 'hun', 'ho', 'tha', 'thi', 'the',
  'main', 'mein', 'mai', 'hum', 'aap', 'mujhe', 'mera', 'meri', 'ko', 'ke', 'ki', 'ka', 'se', 'par', 'pe', 'aur',
  'ya', 'bhi', 'kar', 'karna', 'karne', 'karein', 'karen', 'sakta', 'sakte', 'sakti', 'chahiye', 'batao', 'bataiye',
  'bataye', 'kripya', 'kripaya', 'baare', 'bare', 'liye', 'namaste', 'ji', 'please', 'yeh', 'ye', 'woh', 'wo',
  // Hindi (Devanagari)
  'क्या', 'कैसे', 'कहाँ', 'कब', 'कौन', 'क्यों', 'है', 'हैं', 'हूँ', 'हो', 'था', 'थी', 'थे',
  'मैं', 'हम', 'आप', 'मुझे', 'मेरा', 'मेरी', 'को', 'के', 'की', 'का', 'से', 'पर', 'और', 'या', 'भी',
  'कर', 'करना', 'करने', 'करें', 'सकता', 'सकते', 'चाहिए', 'बताइए', 'बताएं', 'कृपया', 'बारे', 'लिए', 'यह', 'वह',
]);

/** Cross-lingual domain synonyms so Hindi, Hinglish, and English queries retrieve accurately. */
const QUERY_SYNONYMS: Record<string, string[]> = {
  chara: ['चारा', 'fodder', 'feeding', 'आहार', 'meals', 'feed'],
  fodder: ['chara', 'चारा', 'feeding', 'आहार'],
  feeding: ['चारा', 'आहार', 'fodder', 'meals'],
  चारा: ['chara', 'fodder', 'feeding', 'आहार'],
  donate: ['donation', 'दान', 'सहयोग', 'bank', 'ifsc', 'neft', 'imps', 'account'],
  donation: ['donate', 'दान', 'सहयोग', 'bank', 'ifsc', 'account'],
  dan: ['donate', 'donation', 'दान', 'सहयोग', 'bank', 'account'],
  दान: ['donate', 'donation', 'सहयोग', 'बैंक', 'खाता'],
  सहयोग: ['donate', 'donation', 'दान', 'contribute', 'support'],
  bank: ['बैंक', 'sbi', 'account', 'ifsc', 'खाता', '37901148805', 'sbin0030077'],
  account: ['खाता', 'bank', 'ifsc', 'sbi'],
  ifsc: ['sbi', 'bank', 'sbin0030077', 'खाता'],
  upi: ['upi', 'qr', 'bank', 'whatsapp', 'donate'],
  ilaj: ['उपचार', 'चिकित्सालय', 'चिकित्सा', 'veterinary', 'treatment', 'medical', 'dispensary', 'घायल', 'injured'],
  treatment: ['उपचार', 'चिकित्सालय', 'veterinary', 'dispensary', 'injured', 'घायल'],
  veterinary: ['चिकित्सालय', 'चिकित्सा', 'उपचार', 'dispensary', 'injured', 'medical'],
  hospital: ['चिकित्सालय', 'dispensary', 'veterinary', 'उपचार', 'treatment'],
  dispensary: ['चिकित्सालय', 'veterinary', 'treatment', 'injured'],
  injured: ['घायल', 'accident', 'एक्सीडेंटल', 'दुर्घटना', 'veterinary', 'dispensary', 'उपचार'],
  ghayal: ['घायल', 'injured', 'accident', 'उपचार', 'चिकित्सालय', 'veterinary'],
  घायल: ['injured', 'accident', 'उपचार', 'चिकित्सालय', 'veterinary'],
  laddoo: ['लड्डू', 'औषधीय', 'medicinal', 'herbal', 'winter', 'शीतकालीन', 'ठंड'],
  लड्डू: ['laddoo', 'medicinal', 'herbal', 'winter', 'शीतकालीन'],
  winter: ['शीतकालीन', 'ठंड', 'लड्डू', 'laddoo'],
  thand: ['ठंड', 'शीतकालीन', 'winter', 'लड्डू', 'laddoo'],
  lumpy: ['लंपी', 'virus', 'वायरस', 'vaccine', 'vaccination', 'टीकाकरण', 'वैक्सीन'],
  लंपी: ['lumpy', 'vaccination', 'vaccine', 'टीकाकरण'],
  vaccine: ['वैक्सीन', 'टीकाकरण', 'vaccination', 'lumpy', 'लंपी'],
  vaccination: ['टीकाकरण', 'वैक्सीन', 'lumpy', 'लंपी'],
  radium: ['रेडियम', 'belt', 'बेल्ट', 'reflective', 'रात्रि', 'night', 'accident'],
  रेडियम: ['radium', 'belt', 'बेल्ट', 'reflective', 'night'],
  belt: ['बेल्ट', 'radium', 'रेडियम', 'reflective'],
  tree: ['पेड़', 'वृक्षारोपण', 'trees', 'plantation', 'पर्यावरण', 'environment'],
  trees: ['पेड़', 'वृक्षारोपण', 'plantation', 'environment'],
  plantation: ['वृक्षारोपण', 'पेड़', 'trees', 'environment'],
  ped: ['पेड़', 'वृक्षारोपण', 'trees', 'plantation'],
  वृक्षारोपण: ['tree', 'trees', 'plantation', 'environment'],
  organic: ['जैविक', 'farming', 'खेती', 'गोबर', 'गोमूत्र', 'gomutra'],
  जैविक: ['organic', 'farming', 'खेती', 'gomutra'],
  address: ['पता', 'location', 'sironj', 'सिरोंज', 'vidisha', 'विदिशा'],
  location: ['पता', 'address', 'sironj', 'सिरोंज', 'vidisha', 'विदिशा'],
  pata: ['पता', 'address', 'location', 'सिरोंज', 'sironj'],
  पता: ['address', 'location', 'सिरोंज', 'sironj', 'विदिशा'],
  contact: ['संपर्क', 'phone', 'फ़ोन', 'whatsapp', 'email', 'ईमेल', 'number'],
  sampark: ['संपर्क', 'contact', 'phone', 'whatsapp', 'email'],
  संपर्क: ['contact', 'phone', 'whatsapp', 'email'],
  phone: ['फ़ोन', 'मोबाइल', 'number', 'contact', 'whatsapp', 'संपर्क'],
  whatsapp: ['whatsapp', 'contact', 'संपर्क', 'qr', '8827311747'],
  hours: ['समय', 'samay', 'visiting', 'darshan', 'दर्शन', 'open', '7:00'],
  samay: ['समय', 'hours', 'visiting', 'दर्शन', '7:00'],
  समय: ['hours', 'visiting', 'दर्शन', '7:00'],
  team: ['टीम', 'committee', 'समिति', 'president', 'अध्यक्ष', 'secretary', 'सचिव', 'treasurer', 'कोषाध्यक्ष', 'sevak', 'गौसेवक'],
  टीम: ['team', 'committee', 'समिति', 'अध्यक्ष', 'सचिव', 'गौसेवक'],
  president: ['अध्यक्ष', 'mahendra', 'महेंद्र', 'team'],
  adhyaksh: ['अध्यक्ष', 'president', 'mahendra', 'महेंद्र', 'team'],
  अध्यक्ष: ['president', 'mahendra', 'महेंद्र', 'team'],
  secretary: ['सचिव', 'divyansh', 'दिव्यांश', 'narendra', 'नरेंद्र', 'team'],
  sachiv: ['सचिव', 'secretary', 'divyansh', 'दिव्यांश', 'narendra', 'नरेंद्र'],
  सचिव: ['secretary', 'divyansh', 'दिव्यांश', 'narendra', 'नरेंद्र'],
  treasurer: ['कोषाध्यक्ष', 'pankaj', 'पंकज', 'team'],
  koshadhyaksh: ['कोषाध्यक्ष', 'treasurer', 'pankaj', 'पंकज'],
  volunteer: ['स्वयंसेवक', 'swayamsevak', 'गौसेवक', 'seva', 'join'],
  swayamsevak: ['स्वयंसेवक', 'volunteer', 'गौसेवक'],
  history: ['इतिहास', 'founded', 'स्थापना', '2017', 'jinoday', 'जिनोदय', 'sudhasagar', 'सुधासागर'],
  founded: ['स्थापना', '2017', 'jinoday', 'जिनोदय', 'history'],
  story: ['कहानी', 'history', '2017', 'jinoday'],
  mission: ['मिशन', 'उद्देश्य', 'purpose', 'jeev', 'daya', 'जीवदया'],
  मिशन: ['mission', 'उद्देश्य', 'purpose', 'जीवदया'],
  privacy: ['गोपनीयता', 'policy', 'नीति', 'data', 'cookies'],
  गोपनीयता: ['privacy', 'policy', 'data'],
  cow: ['गाय', 'गौवंश', 'cattle', 'cows', 'गौमाता'],
  cows: ['गाय', 'गौवंश', 'cattle', 'cow', '230'],
  cattle: ['गौवंश', 'गाय', 'cows', 'cow', '230'],
  gaay: ['गाय', 'गौवंश', 'cow', 'cows', 'cattle'],
  गाय: ['cow', 'cows', 'cattle', 'गौवंश'],
  गौवंश: ['cattle', 'cows', 'cow', '230'],
};

/** Generic domain terms present across almost all documents (lower IDF weight). */
const GENERIC_DOMAIN_TERMS = new Set([
  'gaushala', 'गौशाला', 'sironj', 'सिरोंज', 'sudhasagar', 'सुधासागर', 'sant', 'संत',
  'seva', 'सेवा', 'gau', 'गौ', 'jeev', 'daya', 'जीवदया',
]);

function extractQueryGroups(query: string): {
  primary: string[];
  groups: { primary: string; variants: string[]; isGeneric: boolean }[];
  allVariants: string[];
} {
  const tokens = tokenizeText(query).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const primary = Array.from(new Set(tokens));
  const allSet = new Set<string>();
  const groups = primary.map((tok) => {
    const variants = new Set<string>([tok]);
    const syns = QUERY_SYNONYMS[tok];
    if (syns) {
      for (const s of syns) {
        const norm = normalizeChatText(s);
        if (norm) variants.add(norm);
      }
    }
    for (const v of variants) allSet.add(v);
    return {
      primary: tok,
      variants: Array.from(variants),
      isGeneric: GENERIC_DOMAIN_TERMS.has(tok),
    };
  });
  return { primary, groups, allVariants: Array.from(allSet) };
}

function docMatchesTerm(tokenSet: Set<string>, normalizedText: string, term: string): boolean {
  if (tokenSet.has(term)) return true;
  if (term.length >= 5) {
    for (const tok of tokenSet) {
      if (tok.startsWith(term) || (tok.length >= 5 && term.startsWith(tok))) return true;
    }
  }
  if (term.includes(' ') && normalizedText.includes(term)) return true;
  return false;
}

function buildExcerpt(content: string, matchTerms: string[], maxChars: number): string {
  const lines = content
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (content.length <= maxChars) return lines.join('\n');

  const scoredLines = lines.map((line, index) => {
    const norm = normalizeChatText(line);
    const lineTokens = new Set(tokenizeText(norm));
    let hits = 0;
    for (const term of matchTerms) {
      if (term.length >= 2 && docMatchesTerm(lineTokens, norm, term)) {
        hits += GENERIC_DOMAIN_TERMS.has(term) ? 0.5 : 2;
      }
    }
    return { line, index, hits };
  });

  scoredLines.sort((a, b) => b.hits - a.hits || a.index - b.index);

  const selectedIndices = new Set<number>();
  let total = 0;
  for (const item of scoredLines) {
    if (selectedIndices.size > 0 && item.hits === 0) break;
    const nextLen = total + item.line.length + 1;
    if (nextLen > maxChars && selectedIndices.size > 0) continue;
    selectedIndices.add(item.index);
    total = nextLen;
    if (total >= maxChars * 0.85) break;
  }

  if (selectedIndices.size === 0 && lines.length > 0) {
    return lines[0].slice(0, maxChars);
  }

  const ordered = Array.from(selectedIndices)
    .sort((a, b) => a - b)
    .map((i) => lines[i])
    .join('\n');

  return ordered.length > maxChars ? `${ordered.slice(0, maxChars - 1)}…` : ordered;
}

export interface RetrieveOptions {
  limit?: number;
  minScore?: number;
  maxExcerptChars?: number;
  maxTotalChars?: number;
}

/**
 * Retrieves top relevant verified documents with bounded excerpts.
 * Returns [] for out-of-domain or irrelevant queries so callers trigger an honest fallback.
 */
export function retrieveKnowledge(
  query: string,
  documents: KnowledgeDocument[],
  options: RetrieveOptions = {},
): RetrievedDocument[] {
  const limit = options.limit ?? 4;
  const minScore = options.minScore ?? 2.0;
  const maxExcerptChars = options.maxExcerptChars ?? 850;
  const maxTotalChars = options.maxTotalChars ?? 3000;

  const { primary, groups, allVariants } = extractQueryGroups(query);
  if (primary.length === 0 || documents.length === 0) return [];

  const nonGenericGroups = groups.filter((g) => !g.isGeneric);

  // Pre-tokenize docs and compute IDF across corpus
  const normalizedDocs = documents.map((doc) => {
    const normTitle = normalizeChatText(`${doc.title} ${doc.titleHi} ${doc.titleEn}`);
    const normBody = normalizeChatText(doc.content);
    return {
      doc,
      normTitle,
      normBody,
      titleTokens: new Set(tokenizeText(normTitle)),
      bodyTokens: new Set(tokenizeText(normBody)),
    };
  });

  const docFreq = new Map<string, number>();
  for (const term of allVariants) {
    let df = 0;
    for (const d of normalizedDocs) {
      if (docMatchesTerm(d.titleTokens, d.normTitle, term) || docMatchesTerm(d.bodyTokens, d.normBody, term)) {
        df += 1;
      }
    }
    docFreq.set(term, df);
  }

  const totalDocs = documents.length;
  const scored: { doc: KnowledgeDocument; score: number }[] = [];

  for (const entry of normalizedDocs) {
    let score = 0;
    let matchedNonGenericConcepts = 0;

    for (const group of groups) {
      let bestConceptScore = 0;
      let matched = false;

      for (const variant of group.variants) {
        const df = docFreq.get(variant) ?? 0;
        if (df === 0) continue;

        const inTitle = docMatchesTerm(entry.titleTokens, entry.normTitle, variant);
        const inBody = docMatchesTerm(entry.bodyTokens, entry.normBody, variant);
        if (!inTitle && !inBody) continue;

        matched = true;
        const isExactPrimary = variant === group.primary;
        const idf = Math.log(1 + (totalDocs + 1) / (df + 0.5));
        const baseWeight = group.isGeneric ? 0.35 : isExactPrimary ? 1.45 : 1.05;

        let variantScore = 0;
        if (inTitle) variantScore += baseWeight * (1.8 + idf);
        if (inBody) variantScore += baseWeight * (0.95 + idf * 0.65);
        bestConceptScore = Math.max(bestConceptScore, variantScore);
      }

      if (matched) {
        score += bestConceptScore;
        if (!group.isGeneric) matchedNonGenericConcepts += 1;
      }
    }

    // Precision guard: reject off-domain queries that only accidentally hit 1 common word out of several
    if (nonGenericGroups.length > 0) {
      if (matchedNonGenericConcepts === 0) continue;
      if (nonGenericGroups.length >= 3 && matchedNonGenericConcepts < 2) continue;
    }

    if (score >= minScore) {
      scored.push({ doc: entry.doc, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const results: RetrievedDocument[] = [];
  let remainingChars = maxTotalChars;

  for (const item of scored.slice(0, limit)) {
    if (remainingChars < 180) break;
    const budget = Math.min(maxExcerptChars, remainingChars);
    const excerpt = buildExcerpt(item.doc.content, allVariants, budget);
    results.push({
      document: item.doc,
      excerpt,
      score: Number(item.score.toFixed(2)),
    });
    remainingChars -= excerpt.length;
  }

  return results;
}
