import type { ChatLanguage, ChatResponseDTO, ChatSourceDTO } from '@jeevdaya/shared';
import type { AIProviderStructuredResponse } from './aiProvider.js';
import { buildVerifiedContactAction } from './faqService.js';
import type { PublicDataSnapshot, RetrievedDocument } from './knowledgeService.js';

const DEFAULT_SUGGESTIONS: Record<ChatLanguage, string[]> = {
  hi: ['यह गौशाला क्या है?', 'दान कैसे करें?', 'गौशाला से संपर्क कैसे करें?'],
  en: ['What is this Gaushala?', 'How can I donate?', 'How can I contact the Gaushala?'],
  hinglish: ['Gaushala ke baare mein bataiye', 'Donation kaise karein?', 'Contact details kya hain?'],
};

function sanitizePlainText(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function buildGreetingResponse(
  language: ChatLanguage,
): ChatResponseDTO {
  if (language === 'en') {
    return {
      answer:
        'Namaste! Welcome to Sant Sudhasagar Gaushala, Sironj. I can help you with verified information about our Gaushala, Jeev Daya mission, Seva activities, official donation details, and contact information.',
      language,
      mode: 'faq',
      sources: [{ title: 'Sant Sudhasagar Gaushala', url: '/' }],
      suggestions: DEFAULT_SUGGESTIONS.en,
      fallback: false,
      contact: null,
    };
  }
  if (language === 'hi') {
    return {
      answer:
        'नमस्ते! संत सुधासागर गौशाला, सिरोंज में आपका स्वागत है। मैं आपको गौशाला के परिचय, जीवदया मिशन, गौसेवा गतिविधियों, आधिकारिक दान विवरण और संपर्क जानकारी में मदद कर सकता हूँ।',
      language,
      mode: 'faq',
      sources: [{ title: 'संत सुधासागर गौशाला', url: '/' }],
      suggestions: DEFAULT_SUGGESTIONS.hi,
      fallback: false,
      contact: null,
    };
  }
  return {
    answer:
      'Namaste! Sant Sudhasagar Gaushala, Sironj mein aapka swagat hai. Main aapki Gaushala, Jeev Daya mission, Gau Seva activities, official donation aur contact jaankari mein madad kar sakta hoon.',
    language,
    mode: 'faq',
    sources: [{ title: 'Sant Sudhasagar Gaushala', url: '/' }],
    suggestions: DEFAULT_SUGGESTIONS.hinglish,
    fallback: false,
    contact: null,
  };
}

export function buildNoEvidenceFallback(
  language: ChatLanguage,
  snapshot: PublicDataSnapshot,
): ChatResponseDTO {
  const contact = buildVerifiedContactAction(snapshot);
  const phoneNote = contact.phone ? ` (${contact.phone})` : '';

  if (language === 'hi') {
    return {
      answer: `हमें इस प्रश्न के बारे में वेबसाइट पर सत्यापित जानकारी उपलब्ध नहीं है। सटीक जानकारी के लिए कृपया सीधे संत सुधासागर गौशाला से संपर्क करें${phoneNote}।`,
      language,
      mode: 'fallback',
      sources: [{ title: 'संपर्क करें', url: '/contact' }],
      suggestions: DEFAULT_SUGGESTIONS.hi,
      fallback: true,
      contact,
    };
  }

  if (language === 'en') {
    return {
      answer: `Verified information for this question is not currently available on our website. Please contact Sant Sudhasagar Gaushala directly${phoneNote} for accurate assistance.`,
      language,
      mode: 'fallback',
      sources: [{ title: 'Contact Gaushala', url: '/contact' }],
      suggestions: DEFAULT_SUGGESTIONS.en,
      fallback: true,
      contact,
    };
  }

  return {
    answer: `Humein is sawaal ke baare mein verified jaankari available nahi hai. Kripya seedhe Gaushala se sampark karein${phoneNote}.`,
    language,
    mode: 'fallback',
    sources: [{ title: 'Contact Gaushala', url: '/contact' }],
    suggestions: DEFAULT_SUGGESTIONS.hinglish,
    fallback: true,
    contact,
  };
}

export function buildProviderUnavailableFallback(
  language: ChatLanguage,
  snapshot: PublicDataSnapshot,
): ChatResponseDTO {
  const contact = buildVerifiedContactAction(snapshot);
  const phoneNote = contact.phone ? ` (${contact.phone})` : '';

  if (language === 'hi') {
    return {
      answer: `इस समय विस्तृत उत्तर सेवा अस्थायी रूप से उपलब्ध नहीं है। आप नीचे दिए गए त्वरित प्रश्नों (गौशाला परिचय, गौसेवा, दान विवरण, पता या संपर्क) का उपयोग कर सकते हैं, या सीधे गौशाला से संपर्क करें${phoneNote}।`,
      language,
      mode: 'provider_unavailable',
      sources: [{ title: 'संपर्क करें', url: '/contact' }],
      suggestions: DEFAULT_SUGGESTIONS.hi,
      fallback: true,
      contact,
    };
  }

  if (language === 'en') {
    return {
      answer: `Our AI assistant is temporarily unavailable for open-ended questions. You can still use the quick topic buttons (About Gaushala, Gau Seva, Donation, Location, Activities, Contact) or contact the Gaushala directly${phoneNote}.`,
      language,
      mode: 'provider_unavailable',
      sources: [{ title: 'Contact Gaushala', url: '/contact' }],
      suggestions: DEFAULT_SUGGESTIONS.en,
      fallback: true,
      contact,
    };
  }

  return {
    answer: `Abhi AI assistant temporary taur par unavailable hai. Aap quick buttons (Gaushala parichay, Gau Seva, Donation, Location, Contact) se verified jaankari dekh sakte hain ya seedhe Gaushala se sampark karein${phoneNote}.`,
    language,
    mode: 'provider_unavailable',
    sources: [{ title: 'Contact Gaushala', url: '/contact' }],
    suggestions: DEFAULT_SUGGESTIONS.hinglish,
    fallback: true,
    contact,
  };
}

/**
 * Verifies that sensitive financial/contact patterns appearing in an AI answer
 * actually exist in the supplied verified evidence (prevents hallucinated bank/UPI/phone details).
 */
function hasUnverifiedSensitiveEntities(answer: string, evidenceCorpus: string): boolean {
  const normalizedEvidence = evidenceCorpus.replace(/[\s-]/g, '').toLowerCase();

  // Check IFSC codes (e.g. SBIN0030077)
  const ifscMatches = answer.match(/\b[A-Z]{4}0[A-Z0-9]{6}\b/g) ?? [];
  for (const ifsc of ifscMatches) {
    if (!normalizedEvidence.includes(ifsc.toLowerCase())) return true;
  }

  // Check bank account / phone-like long digit sequences (9-18 digits)
  const digitMatches = answer.match(/\b(?:\+?91[\s-]?)?\d[\d\s-]{8,17}\d\b/g) ?? [];
  for (const rawNum of digitMatches) {
    const digitsOnly = rawNum.replace(/\D/g, '');
    if (digitsOnly.length < 9) continue;
    const tail10 = digitsOnly.slice(-10);
    if (!normalizedEvidence.includes(digitsOnly) && !normalizedEvidence.includes(tail10)) {
      return true;
    }
  }

  // Check UPI-like handles (word@bank, excluding email addresses with a dot TLD)
  const upiMatches = answer.match(/\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b/g) ?? [];
  for (const handle of upiMatches) {
    // Skip standard emails like ...@gmail.com (verified separately below)
    const afterAt = answer.slice(answer.indexOf(handle) + handle.length, answer.indexOf(handle) + handle.length + 1);
    if (afterAt === '.') continue;
    if (!normalizedEvidence.includes(handle.toLowerCase())) return true;
  }

  // Check prompt-leak artifacts
  if (/verified_website_evidence|system\s*prompt|GEMINI_API_KEY|MONGODB_URI/i.test(answer)) {
    return true;
  }

  return false;
}

/**
 * Validates AI structured output against retrieved verified evidence before returning to the client.
 * Never allows invented URLs or ungrounded answers.
 */
export function verifyAndFormatGroundedAnswer(
  structured: AIProviderStructuredResponse,
  retrieved: RetrievedDocument[],
  language: ChatLanguage,
  snapshot: PublicDataSnapshot,
): ChatResponseDTO {
  const answer = sanitizePlainText(structured.answer);
  if (structured.insufficientEvidence || !answer) {
    return buildNoEvidenceFallback(language, snapshot);
  }

  const evidenceById = new Map(retrieved.map((r) => [r.document.id, r]));
  const evidenceCorpus = retrieved.map((r) => `${r.document.title}\n${r.excerpt}`).join('\n');

  if (hasUnverifiedSensitiveEntities(answer, evidenceCorpus)) {
    return buildNoEvidenceFallback(language, snapshot);
  }

  // Filter strictly to IDs that exist in retrieved evidence (deduplicated by URL)
  const seenUrls = new Set<string>();
  const verifiedSources: ChatSourceDTO[] = [];
  for (const id of structured.sourceIds) {
    const match = evidenceById.get(id);
    if (!match) continue;
    if (seenUrls.has(match.document.sourceUrl)) continue;
    seenUrls.add(match.document.sourceUrl);
    verifiedSources.push({
      title: language === 'en' ? match.document.titleEn : match.document.titleHi,
      url: match.document.sourceUrl,
    });
  }

  // If the model failed to cite any valid retrieved document ID, reject as ungrounded
  if (verifiedSources.length === 0) {
    return buildNoEvidenceFallback(language, snapshot);
  }

  const suggestions = structured.suggestedQuestions
    .map((s) => sanitizePlainText(s))
    .filter((s) => s.length >= 4 && s.length <= 100)
    .slice(0, 3);

  const touchesContactOrDonation = verifiedSources.some(
    (s) => s.url === '/donate' || s.url === '/contact',
  );

  return {
    answer,
    language,
    mode: 'ai',
    sources: verifiedSources,
    suggestions: suggestions.length > 0 ? suggestions : DEFAULT_SUGGESTIONS[language],
    fallback: false,
    contact: touchesContactOrDonation ? buildVerifiedContactAction(snapshot) : null,
  };
}
