import type { ChatLanguage, ChatRequestLanguage } from '@jeevdaya/shared';

const DEVANAGARI_RE = /[\u0900-\u097F]/g;

/** High-signal Romanized Hindi words (excluding domain proper nouns like gaushala/sironj/jeev/daya/seva). */
const STRONG_HINGLISH_WORDS = new Set([
  'kaise', 'kese', 'kahan', 'kaha', 'kidhar', 'kya', 'kyu', 'kyon', 'kyunki',
  'kab', 'kaun', 'kon', 'kitna', 'kitne', 'kitni',
  'hai', 'hain', 'he', 'hoon', 'hun', 'hu', 'tha', 'thi', 'the',
  'kar', 'karna', 'karne', 'kare', 'karein', 'karen', 'karenge', 'kiya', 'karte', 'karti',
  'sakta', 'sakte', 'sakti', 'chahiye', 'chaiye', 'chahta', 'chahti', 'chahte',
  'batao', 'bataiye', 'bataye', 'batayein', 'bata', 'batana',
  'madad', 'sampark', 'pata', 'jaankari', 'jankari', 'vishay', 'baare', 'bare',
  'namaste', 'namaskar', 'pranam', 'dhanyavaad', 'dhanyawad', 'shukriya', 'kripya', 'kripaya',
  'aap', 'aapka', 'aapki', 'aapke', 'main', 'mein', 'mai', 'hum', 'humein', 'hume',
  'mujhe', 'mjhe', 'mera', 'meri', 'mere', 'tum', 'yahan', 'yaha', 'wahan', 'waha',
  'nahi', 'nahin', 'na', 'haan', 'han', 'ji', 'jee',
  'ko', 'ke', 'ki', 'ka', 'se', 'par', 'pe', 'aur', 'bhi', 'liye', 'wala', 'wali',
  'samay', 'khulta', 'khulti', 'khulega', 'darshan',
  'daan', 'dan', 'chara', 'charah', 'gaay', 'gay', 'gaye', 'gouwansh', 'gauvansh',
  'ghayal', 'bimar', 'beemar', 'ilaj', 'ilaaj', 'upchar', 'pashu', 'sahyog', 'sahayog',
  'judi', 'jude', 'judna', 'dekhein', 'dekhen', 'bhejna', 'bhej', 'kharch', 'kharcha',
  'adhyaksh', 'sachiv', 'koshadhyaksh', 'swayamsevak', 'gausevak', 'pramukh',
  'sardi', 'thand', 'laddoo', 'laddu', 'ped', 'vriksh', 'tika', 'teeka',
]);

/** Words that almost unambiguously indicate Hinglish even if only 1 appears in a short query. */
const DEFINITE_HINGLISH_MARKERS = new Set([
  'kaise', 'kese', 'kahan', 'kaha', 'kidhar', 'kya', 'kyon', 'kyu', 'kaun', 'kitne', 'kitna',
  'batao', 'bataiye', 'bataye', 'batayein', 'chahiye', 'chaiye', 'sakta', 'sakte', 'sakti',
  'hoon', 'hun', 'hain', 'kripya', 'kripaya', 'sampark', 'jaankari', 'jankari', 'baare',
  'dhanyavaad', 'dhanyawad', 'shukriya', 'mujhe', 'humein', 'karna', 'karein', 'karen',
  'khulta', 'khulti', 'ghayal', 'ilaaj', 'ilaj', 'upchar', 'daan', 'chara', 'gaay',
]);

const SPELLING_NORMALIZATIONS: [RegExp, string][] = [
  [/\b(?:goshala|gowshala|gaoshala|gaushla|goushala)\b/g, 'gaushala'],
  [/\b(?:gauseva|gausewa|gowseva|goseva|gau\s+sewa)\b/g, 'gau seva'],
  [/\b(?:jeevdaya|jivdaya|jiv\s+daya)\b/g, 'jeev daya'],
  [/\b(?:daan|daanpatra)\b/g, 'dan'],
  [/\b(?:donet|donat|donetion|donashan)\b/g, 'donate'],
  [/\b(?:adres|adress|addres|adrs)\b/g, 'address'],
  [/\b(?:loction|locaton|locashan)\b/g, 'location'],
  [/\b(?:contect|contakt|kontact)\b/g, 'contact'],
  [/\b(?:kaha|kidhar|khan)\b/g, 'kahan'],
  [/\b(?:kese|kaese)\b/g, 'kaise'],
  [/\b(?:jankari|jankaari|jaankaari)\b/g, 'jaankari'],
  [/\b(?:charah|chaara)\b/g, 'chara'],
  [/\b(?:ilaaj|elaaj|elaj)\b/g, 'ilaj'],
  [/\b(?:laddu|ladoo|laddo)\b/g, 'laddoo'],
  [/\b(?:timings|timing|timeing)\b/g, 'hours'],
  [/\b(?:sironz|seronj)\b/g, 'sironj'],
  [/\b(?:sudha\s+sagar)\b/g, 'sudhasagar'],
  [/\b(?:gausevak|gowsevak|gaosevak)\b/g, 'gau sevak'],
];

/**
 * Normalize text for FAQ & retrieval matching while preserving Devanagari and Latin scripts.
 */
export function normalizeChatText(input: string): string {
  let text = input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['"`“”‘’]/g, '')
    .replace(/[?!.,;:()[\]{}/\\|_~@#$%^&*+=<>—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [pattern, replacement] of SPELLING_NORMALIZATIONS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, ' ').trim();
}

export function tokenizeText(input: string): string[] {
  const normalized = normalizeChatText(input);
  if (!normalized) return [];
  return normalized.split(' ').filter((tok) => tok.length > 0);
}

/**
 * Automatically detects Hindi (Devanagari), Hinglish (Romanized Hindi), or English.
 */
export function detectChatLanguage(
  message: string,
  requested: ChatRequestLanguage = 'auto',
): ChatLanguage {
  if (requested !== 'auto') {
    return requested;
  }

  const trimmed = message.trim();
  if (!trimmed) return 'hi';

  const devanagariMatches = trimmed.match(DEVANAGARI_RE);
  const devanagariCount = devanagariMatches ? devanagariMatches.length : 0;
  const latinMatches = trimmed.match(/[a-zA-Z]/g);
  const latinCount = latinMatches ? latinMatches.length : 0;

  if (devanagariCount >= 2 && devanagariCount >= latinCount * 0.25) {
    return 'hi';
  }
  if (devanagariCount > 0 && latinCount === 0) {
    return 'hi';
  }

  const rawTokens = trimmed
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (rawTokens.length === 0) {
    return devanagariCount > 0 ? 'hi' : 'en';
  }

  let strongHits = 0;
  let definiteHit = false;
  for (const token of rawTokens) {
    if (STRONG_HINGLISH_WORDS.has(token)) {
      strongHits += 1;
    }
    if (DEFINITE_HINGLISH_MARKERS.has(token)) {
      definiteHit = true;
    }
  }

  if (definiteHit || strongHits >= 2 || (rawTokens.length <= 3 && strongHits >= 1)) {
    return 'hinglish';
  }

  return 'en';
}
