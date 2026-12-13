import type {
  ChatContactActionDTO,
  ChatLanguage,
  ChatQuickActionDTO,
  ChatSourceDTO,
} from '@jeevdaya/shared';
import type { PublicDataSnapshot } from './knowledgeService.js';
import { normalizeChatText, tokenizeText } from './languageDetector.js';

export type FaqCategory =
  | 'about'
  | 'gau-seva'
  | 'donation'
  | 'location'
  | 'contact'
  | 'activities';

export interface FaqDefinition {
  id: string;
  category: FaqCategory;
  question: { hi: string; en: string; hinglish: string };
  alternatives: string[];
  /** Core keywords that reinforce intent matching when phrasing varies. */
  intentKeywords: string[];
  /**
   * Terms signaling the user is asking for a specific detail outside this general FAQ
   * (e.g., daily costs, 80G tax receipt, UPI ID, specific blog topic, committee member name).
   * Presence penalizes FAQ confidence so the query routes to grounded retrieval / fallback.
   */
  specificOutOfScopeTerms?: string[];
  sourceUrl: string;
  sourceTitle: { hi: string; en: string };
  buildAnswer: (lang: ChatLanguage, snapshot: PublicDataSnapshot) => string;
  suggestions: { hi: string[]; en: string[]; hinglish: string[] };
  includeContactAction?: boolean;
}

export interface FaqMatchResult {
  faqId: string;
  category: FaqCategory;
  confidence: number;
  answer: string;
  sources: ChatSourceDTO[];
  suggestions: string[];
  contact: ChatContactActionDTO | null;
}

/** Public quick-action chips shown inside the Gaushala Seva Assistant widget. */
export const CHAT_QUICK_ACTIONS: ChatQuickActionDTO[] = [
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

const UNVERIFIED_DETAIL_PENALTY_TERMS = new Set([
  '80g', 'tax', 'receipt', 'certificate', 'pan', 'gst', 'csr', 'fcra',
  'salary', 'staff', 'employee', 'employees', 'job', 'vacancy', 'hiring',
  'cost', 'expense', 'expenses', 'budget', 'price', 'rate', 'fee', 'fees', 'rupees', 'rs', 'kharch', 'kharcha',
  'milk', 'doodh', 'dudh', 'ghee', 'paneer', 'shop', 'buy', 'sell', 'product', 'products',
  'upi', 'paytm', 'phonepe', 'gpay', 'googlepay', 'card', 'credit', 'debit', 'razorpay', 'stripe',
  'lumpy', 'लंपी', 'vaccine', 'टीकाकरण', 'tree', 'trees', 'पेड़', 'वृक्षारोपण', 'radium', 'रेडियम', 'laddoo', 'लड्डू',
  'president', 'अध्यक्ष', 'secretary', 'सचिव', 'treasurer', 'कोषाध्यक्ष', 'team', 'टीम', 'member', 'members',
  'blog', 'blogs', 'ब्लॉग', 'article', 'news', 'gallery', 'photos', 'गैलरी', 'privacy', 'गोपनीयता',
  'stay', 'room', 'dharamshala', 'hotel', 'parking', 'train', 'bus', 'distance',
]);

export function buildVerifiedContactAction(snapshot: PublicDataSnapshot): ChatContactActionDTO {
  const primaryPhone = snapshot.contents.contact.phones[0]?.number;
  const whatsappUrl = snapshot.contents.donation.whatsapp.link || undefined;
  const email = snapshot.contents.contact.email || undefined;
  return {
    contactUrl: '/contact',
    donateUrl: '/donate',
    ...(primaryPhone ? { phone: primaryPhone } : {}),
    ...(whatsappUrl ? { whatsappUrl } : {}),
    ...(email ? { email } : {}),
  };
}

function formatPhones(snapshot: PublicDataSnapshot, lang: ChatLanguage): string {
  const phones = snapshot.contents.contact.phones;
  if (phones.length === 0) return '';
  return phones
    .map((p) => {
      const label = lang === 'en' ? p.label.en || p.label.hi : p.label.hi || p.label.en;
      return `• ${label}: ${p.number}`;
    })
    .join('\n');
}

/**
 * Curated FAQs backed dynamically by verified public website Content documents.
 * Zero invented statistics, fees, or credentials.
 */
export const CURATED_FAQS: FaqDefinition[] = [
  {
    id: 'about-gaushala',
    category: 'about',
    question: {
      hi: 'यह गौशाला क्या है?',
      en: 'What is this Gaushala?',
      hinglish: 'Yeh Gaushala kya hai?',
    },
    alternatives: [
      'what is this gaushala',
      'what is sant sudhasagar gaushala',
      'tell me about gaushala',
      'about gaushala',
      'about sant sudhasagar gaushala',
      'gaushala ke baare mein bataiye',
      'gaushala ke baare mein batao',
      'gaushala kya hai',
      'yeh gaushala kya hai',
      'sant sudhasagar gaushala kya hai',
      'गौशाला के बारे में बताइए',
      'यह गौशाला क्या है',
      'संत सुधासागर गौशाला क्या है',
      'संत सुधासागर गौशाला का परिचय',
      'गौशाला का परिचय',
    ],
    intentKeywords: ['about', 'gaushala', 'sudhasagar', 'परिचय', 'history', 'founded', 'स्थापना', 'baare'],
    sourceUrl: '/about',
    sourceTitle: { hi: 'गौशाला का परिचय', en: 'About Sant Sudhasagar Gaushala' },
    buildAnswer: (lang, snapshot) => {
      const address =
        lang === 'en'
          ? snapshot.contents.contact.address.en || snapshot.contents.contact.address.hi
          : snapshot.contents.contact.address.hi || snapshot.contents.contact.address.en;

      if (lang === 'hi') {
        return `संत सुधासागर गौशाला (${address}) की स्थापना सन् 2017 में "जिनोदय जीवदया केंद्र" के रूप में हुई थी। मुनि पुंगव निर्यापक श्रमण 108 सुधासागर जी के आशीर्वाद से सिरोंज समाज ने इसे संत सुधासागर गौशाला नाम दिया।\n\nयह संस्था निराश्रित व घायल गौवंश को सुरक्षित आश्रय, पौष्टिक चारा और लघु पशु चिकित्सालय के माध्यम से उपचार प्रदान करती है। वेबसाइट के परिचय के अनुसार वर्तमान में यहाँ लगभग 230 निराश्रित एवं उपचारित गौवंश आश्रित हैं।`;
      }
      if (lang === 'hinglish') {
        return `Sant Sudhasagar Gaushala (${snapshot.contents.contact.address.en || address}) ki sthapna 2017 mein "Jinoday Jeev Daya Kendra" ke roop mein hui thi. Muni Pungav Niryapak Shraman 108 Sudhasagar Ji ke aashirwad se Sironj samaj ne iska naam Sant Sudhasagar Gaushala rakha.\n\nYahan nirashrit aur ghayal gauvansh ko surakshit aashray, paushtik chara aur Laghu Pashu Chikitsalaya mein upchar diya jata hai. Website par uplabdh jaankari ke anusaar yahan lagbhag 230 gauvansh aashrit hain.`;
      }
      return `Sant Sudhasagar Gaushala (${address}) was founded in 2017 as Jinoday Jeev Daya Kendra and named with the blessings of Muni Pungav Niryapak Shraman 108 Sudhasagar Ji.\n\nIt shelters, feeds, and provides medical care to abandoned and injured cattle through its Small Veterinary Dispensary. According to the About page, the sanctuary currently cares for approximately 230 rescued cattle.`;
    },
    suggestions: {
      hi: ['जीवदया मिशन क्या है?', 'गौशाला में कौन-कौन सी सेवाएँ होती हैं?', 'दान कैसे करें?'],
      en: ['What is Jeev Daya?', 'What activities does the Gaushala conduct?', 'How can I donate?'],
      hinglish: ['Jeev Daya mission kya hai?', 'Gaushala mein kya seva hoti hai?', 'Donation kaise karein?'],
    },
  },
  {
    id: 'jeev-daya-mission',
    category: 'about',
    question: {
      hi: 'जीवदया क्या है और गौशाला का मिशन क्या है?',
      en: 'What is Jeev Daya?',
      hinglish: 'Jeev Daya kya hai?',
    },
    alternatives: [
      'what is jeev daya',
      'what is our mission',
      'what is gaushala mission',
      'purpose of jeev daya',
      'jeev daya mission',
      'jeev daya kya hai',
      'jeev daya mission kya hai',
      'gaushala ka mission kya hai',
      'gaushala ka uddeshya kya hai',
      'जीवदया क्या है',
      'जीवदया मिशन क्या है',
      'गौशाला का उद्देश्य क्या है',
      'हमारा मिशन क्या है',
    ],
    intentKeywords: ['jeev', 'daya', 'जीवदया', 'mission', 'मिशन', 'purpose', 'उद्देश्य'],
    sourceUrl: '/mission',
    sourceTitle: { hi: 'जीवदया एवं हमारा मिशन', en: 'Jeev Daya & Our Mission' },
    buildAnswer: (lang) => {
      if (lang === 'hi') {
        return `जीवदया का अर्थ समस्त जीवों के प्रति अहिंसा, करुणा और रक्षा का भाव है। संत सुधासागर गौशाला (जिनोदय जीवदया केंद्र) का मुख्य उद्देश्य परित्यक्त, निराश्रित एवं घायल गौमाता की सेवा करना है।\n\nहमारे मिशन के चार प्रमुख स्तंभ हैं:\n• बेसहारा व बीमार गायों को सुरक्षित आश्रय और उपचार देना\n• गोबर व गोमूत्र से जैविक खेती को बढ़ावा देना\n• सनातन संस्कृति, अहिंसा व गौमहिमा का प्रचार-प्रसार\n• शीतकालीन लड्डू वितरण, रेडियम बेल्ट और वृक्षारोपण जैसे अभियानों में जन-सहभागिता बढ़ाना।`;
      }
      if (lang === 'hinglish') {
        return `Jeev Daya ka arth sabhi jeevon ke prati ahimsa, karuna aur raksha ka bhav hai. Sant Sudhasagar Gaushala (Jinoday Jeev Daya Kendra) ka mukhya uddeshya nirashrit aur ghayal gau mata ki seva karna hai.\n\nMission ke 4 mukhya stambh hain:\n• Besahara aur bimar gayon ko surakshit aashray aur upchar dena\n• Gobar aur gomutra se jaivik (organic) kheti ko badhawa dena\n• Ahimsa aur gau-sanrakshan ke sanskar failana\n• Sardi mein aushadhiya laddoo, radium belt aur tree plantation jaise seva abhiyanon mein samaj ko jodna.`;
      }
      return `Jeev Daya means compassion, non-violence (ahimsa), and active protection for all living beings. Sant Sudhasagar Gaushala's mission focuses on four verified pillars:\n• Providing rescue, veterinary treatment, and lifelong shelter to abandoned and injured cattle\n• Promoting chemical-free organic farming using cow dung and gomutra\n• Preserving cultural values of ahimsa and cow protection\n• Engaging the community in winter herbal laddoo drives, reflective radium belt safety drives, and tree plantation.`;
    },
    suggestions: {
      hi: ['गौशाला में कौन-कौन सी सेवाएँ होती हैं?', 'मैं गौ सेवा में कैसे सहयोग कर सकता हूँ?', 'गौशाला कहाँ स्थित है?'],
      en: ['What activities does the Gaushala conduct?', 'How can I contribute to Gau Seva?', 'Where is the Gaushala located?'],
      hinglish: ['Gaushala mein kya seva hoti hai?', 'Main gau seva kaise kar sakta hoon?', 'Gaushala kahan hai?'],
    },
  },
  {
    id: 'gau-seva-contribute',
    category: 'gau-seva',
    question: {
      hi: 'मैं गौ सेवा में कैसे सहयोग कर सकता हूँ?',
      en: 'How can I contribute to Gau Seva?',
      hinglish: 'Main gau seva ya chara seva kaise kar sakta hoon?',
    },
    alternatives: [
      'how can i contribute to gau seva',
      'how can i help the gaushala',
      'how to contribute to gau seva',
      'how to do chara seva',
      'how can i volunteer',
      'sponsor a cow',
      'feed for a day',
      'main chara seva kaise kar sakta hoon',
      'main gau seva kaise kar sakta hoon',
      'gau seva mein kaise sahyog karein',
      'gau seva kaise karein',
      'chara seva kaise karein',
      'swayamsevak kaise banein',
      'मैं गौ सेवा में कैसे सहयोग कर सकता हूँ',
      'मैं चारा सेवा कैसे कर सकता हूँ',
      'गौ सेवा कैसे करें',
      'गौशाला की मदद कैसे करें',
      'स्वयंसेवक कैसे बनें',
    ],
    intentKeywords: ['contribute', 'gau seva', 'chara', 'चारा', 'volunteer', 'स्वयंसेवक', 'help', 'सहायता', 'sponsor', 'गोद'],
    sourceUrl: '/donate',
    sourceTitle: { hi: 'गौसेवा सहयोग के तरीके', en: 'Ways to Support Gau Seva' },
    includeContactAction: true,
    buildAnswer: (lang, snapshot) => {
      const ways = snapshot.contents.home.helpWays.items;
      const phone = snapshot.contents.contact.phones[0]?.number ?? '';
      if (lang === 'hi') {
        const list = ways.map((w) => `• ${w.title.hi}: ${w.body.hi}`).join('\n');
        return `आप संत सुधासागर गौशाला में निम्न प्रकार से गौसेवा में सहभागी बन सकते हैं:\n${list}\n\nसहयोग या स्वयंसेवा से जुड़ने के लिए आप हमारे सहयोग पृष्ठ (/donate) पर जा सकते हैं या सीधे ${phone || 'संपर्क पृष्ठ'} पर संपर्क कर सकते हैं।`;
      }
      if (lang === 'hinglish') {
        const list = ways.map((w) => `• ${w.title.en} (${w.title.hi}): ${w.body.en}`).join('\n');
        return `Aap Sant Sudhasagar Gaushala mein in tarikon se Gau Seva aur chara seva mein sahyog kar sakte hain:\n${list}\n\nAap official bank transfer ke liye Donation page (/donate) dekh sakte hain ya volunteer/seva ke liye seedhe ${phone || 'Contact page'} par sampark kar sakte hain.`;
      }
      const list = ways.map((w) => `• ${w.title.en}: ${w.body.en}`).join('\n');
      return `You can support Sant Sudhasagar Gaushala in four verified ways:\n${list}\n\nVisit the Donate page (/donate) for official bank transfer details, or reach out via the Contact page (/contact)${phone ? ` or ${phone}` : ''} to volunteer or arrange a day's fodder seva.`;
    },
    suggestions: {
      hi: ['दान के लिए बैंक विवरण क्या हैं?', 'गौशाला से संपर्क कैसे करें?', 'गौशाला कहाँ स्थित है?'],
      en: ['How can I donate?', 'How can I contact the Gaushala?', 'Where is the Gaushala located?'],
      hinglish: ['Donation ke bank details kya hain?', 'Contact kaise karein?', 'Gaushala kahan hai?'],
    },
  },
  {
    id: 'how-to-donate',
    category: 'donation',
    question: {
      hi: 'गौशाला में दान कैसे करें?',
      en: 'How can I donate?',
      hinglish: 'Gaushala mein donate ya daan kaise karein?',
    },
    alternatives: [
      'how can i donate',
      'how to donate',
      'donation details',
      'bank account details',
      'bank details for donation',
      'donation kaise karein',
      'daan kaise karein',
      'dan kaise kare',
      'donate kaise karein',
      'bank details kya hai',
      'gaushala bank account number',
      'गौशाला में दान कैसे करें',
      'दान कैसे करें',
      'सहयोग कैसे करें',
      'बैंक खाता विवरण',
      'दान के लिए बैंक डिटेल्स',
    ],
    intentKeywords: ['donate', 'donation', 'दान', 'bank', 'बैंक', 'account', 'खाता', 'ifsc', 'सहयोग'],
    sourceUrl: '/donate',
    sourceTitle: { hi: 'आधिकारिक दान विवरण', en: 'Official Donation Information' },
    includeContactAction: true,
    buildAnswer: (lang, snapshot) => {
      const { bank, whatsapp, upi } = snapshot.contents.donation;
      const primaryPhone = snapshot.contents.contact.phones[0]?.number ?? '+91 8827311747';
      const upiLineEn = upi.id ? `\n• Official UPI ID: ${upi.id}` : '';
      const upiLineHi = upi.id ? `\n• आधिकारिक UPI ID: ${upi.id}` : '';

      if (lang === 'hi') {
        return `आप सीधे संस्था के आधिकारिक बैंक खाते में NEFT / IMPS / RTGS के माध्यम से सहयोग राशि भेज सकते हैं:\n• बैंक: ${bank.bankName.hi || bank.bankName.en}\n• खाता नाम: ${bank.accountName.hi || bank.accountName.en}\n• खाता संख्या: ${bank.accountNumber}\n• IFSC कोड: ${bank.ifsc}\n• शाखा: ${bank.branch.hi || bank.branch.en}${upiLineHi}\n\nध्यान दें: यह वेबसाइट सीधे ऑनलाइन पेमेंट प्रोसेस नहीं करती। सहयोग भेजने के बाद कृपया अपना नाम, राशि व ट्रांजैक्शन संदर्भ WhatsApp (${primaryPhone}) पर साझा करें।`;
      }
      if (lang === 'hinglish') {
        return `Aap seedhe Gaushala ke official bank account mein NEFT / IMPS / RTGS ke zariye sahyog bhej sakte hain:\n• Bank: ${bank.bankName.en || bank.bankName.hi}\n• Account Name: ${bank.accountName.en || bank.accountName.hi}\n• Account Number: ${bank.accountNumber}\n• IFSC Code: ${bank.ifsc}\n• Branch: ${bank.branch.en || bank.branch.hi}${upiLineEn}\n\nNote: Yeh website direct online payment process nahi karti. Transfer ke baad kripya apna naam, amount aur transaction reference WhatsApp (${primaryPhone}) par share karein${whatsapp.link ? ` (${whatsapp.link})` : ''}.`;
      }
      return `Donations go directly to the trust's verified bank account via NEFT, IMPS, or RTGS:\n• Bank: ${bank.bankName.en || bank.bankName.hi}\n• Account Name: ${bank.accountName.en || bank.accountName.hi}\n• Account Number: ${bank.accountNumber}\n• IFSC Code: ${bank.ifsc}\n• Branch: ${bank.branch.en || bank.branch.hi}${upiLineEn}\n\nNote: This website does not process online payments directly. After transferring, please share your name, amount, and transaction reference on WhatsApp (${primaryPhone}) for acknowledgement.`;
    },
    suggestions: {
      hi: ['गौशाला से संपर्क कैसे करें?', 'गौ सेवा में अन्य तरीकों से कैसे जुड़ें?', 'गौशाला कहाँ स्थित है?'],
      en: ['How can I contact the Gaushala?', 'How can I contribute to Gau Seva?', 'Where is the Gaushala located?'],
      hinglish: ['Gaushala se sampark kaise karein?', 'Gau seva ke aur tarike kya hain?', 'Gaushala kahan sthit hai?'],
    },
  },
  {
    id: 'location-address',
    category: 'location',
    question: {
      hi: 'गौशाला कहाँ स्थित है?',
      en: 'Where is the Gaushala located?',
      hinglish: 'Gaushala kahan sthit hai?',
    },
    alternatives: [
      'where is the gaushala located',
      'gaushala location',
      'gaushala address',
      'what is the address',
      'where is sant sudhasagar gaushala',
      'gaushala kahan hai',
      'gaushala kahan sthit hai',
      'gaushala ka address kya hai',
      'gaushala ka pata kya hai',
      'address bataiye',
      'location kya hai',
      'गौशाला कहाँ स्थित है',
      'गौशाला कहाँ है',
      'गौशाला का पता क्या है',
      'पता बताइए',
    ],
    intentKeywords: ['where', 'location', 'address', 'pata', 'पता', 'कहाँ', 'kahan', 'located'],
    sourceUrl: '/contact',
    sourceTitle: { hi: 'स्थान एवं संपर्क विवरण', en: 'Location & Contact Details' },
    includeContactAction: true,
    buildAnswer: (lang, snapshot) => {
      const { address, hours } = snapshot.contents.contact;
      if (lang === 'hi') {
        return `संत सुधासागर गौशाला का पता:\n• ${address.hi || address.en}\n• दर्शन का समय: ${hours.hi || hours.en}\n\nअधिक जानकारी या मार्ग निर्देशन के लिए आप हमारे संपर्क पृष्ठ (/contact) पर दिए गए नंबरों पर कॉल कर सकते हैं।`;
      }
      if (lang === 'hinglish') {
        return `Sant Sudhasagar Gaushala ka pata:\n• ${address.en || address.hi}\n• Darshan ka samay: ${hours.en || hours.hi}\n\nVisit karne ya directions ke liye aap Contact page (/contact) par diye gaye numbers par sampark kar sakte hain.`;
      }
      return `Sant Sudhasagar Gaushala is located at:\n• ${address.en || address.hi}\n• Visiting Hours: ${hours.en || hours.hi}\n\nFor directions or to plan a visit, please reach out through our Contact page (/contact).`;
    },
    suggestions: {
      hi: ['गौशाला से संपर्क कैसे करें?', 'गौशाला दर्शन का समय क्या है?', 'गौशाला में कौन-कौन सी सेवाएँ होती हैं?'],
      en: ['How can I contact the Gaushala?', 'What are the visiting hours?', 'What activities does the Gaushala conduct?'],
      hinglish: ['Contact number kya hai?', 'Gaushala khulne ka samay kya hai?', 'Gaushala mein kya seva hoti hai?'],
    },
  },
  {
    id: 'contact-details',
    category: 'contact',
    question: {
      hi: 'गौशाला से संपर्क कैसे करें?',
      en: 'How can I contact the Gaushala?',
      hinglish: 'Gaushala se sampark kaise karein?',
    },
    alternatives: [
      'how can i contact the gaushala',
      'contact details',
      'phone number',
      'contact number',
      'whatsapp number',
      'email address',
      'gaushala se sampark kaise karein',
      'contact kaise karein',
      'phone number kya hai',
      'contact number batao',
      'mobile number kya hai',
      'गौशाला से संपर्क कैसे करें',
      'संपर्क नंबर क्या है',
      'फ़ोन नंबर बताइए',
      'ईमेल क्या है',
    ],
    intentKeywords: ['contact', 'संपर्क', 'sampark', 'phone', 'फ़ोन', 'number', 'नंबर', 'whatsapp', 'email', 'ईमेल'],
    sourceUrl: '/contact',
    sourceTitle: { hi: 'संपर्क विवरण', en: 'Contact Information' },
    includeContactAction: true,
    buildAnswer: (lang, snapshot) => {
      const { email, hours } = snapshot.contents.contact;
      const phoneBlock = formatPhones(snapshot, lang);
      if (lang === 'hi') {
        return `आप संत सुधासागर गौशाला से सीधे निम्न माध्यमों से संपर्क कर सकते हैं:\n${phoneBlock}${email ? `\n• ईमेल: ${email}` : ''}${hours.hi ? `\n• समय: ${hours.hi}` : ''}\n\nआप वेबसाइट के संपर्क फ़ॉर्म (/contact) के माध्यम से भी संदेश भेज सकते हैं।`;
      }
      if (lang === 'hinglish') {
        return `Aap Sant Sudhasagar Gaushala se seedhe in numbers par sampark kar sakte hain:\n${phoneBlock}${email ? `\n• Email: ${email}` : ''}${hours.en ? `\n• Samay: ${hours.en}` : ''}\n\nAap website ke Contact page (/contact) se bhi apna sandesh bhej sakte hain.`;
      }
      return `You can contact Sant Sudhasagar Gaushala directly using these verified details:\n${phoneBlock}${email ? `\n• Email: ${email}` : ''}${hours.en ? `\n• Hours: ${hours.en}` : ''}\n\nYou can also send an inquiry through the Contact page (/contact).`;
    },
    suggestions: {
      hi: ['गौशाला कहाँ स्थित है?', 'दान कैसे करें?', 'गौशाला के बारे में बताइए'],
      en: ['Where is the Gaushala located?', 'How can I donate?', 'What is this Gaushala?'],
      hinglish: ['Gaushala kahan sthit hai?', 'Donation kaise karein?', 'Gaushala ke baare mein bataiye'],
    },
  },
  {
    id: 'visiting-hours',
    category: 'location',
    question: {
      hi: 'गौशाला दर्शन का समय क्या है?',
      en: 'What are the visiting hours?',
      hinglish: 'Gaushala khulne aur darshan ka samay kya hai?',
    },
    alternatives: [
      'what are the visiting hours',
      'visiting hours',
      'opening hours',
      'gaushala timings',
      'when can i visit',
      'gaushala kab khulta hai',
      'darshan ka samay kya hai',
      'visiting time kya hai',
      'गौशाला का समय क्या है',
      'गौशाला दर्शन का समय क्या है',
      'गौशाला कब खुलती है',
    ],
    intentKeywords: ['hours', 'visiting', 'opening', 'open', 'visit', 'समय', 'दर्शन', 'खुलती', 'khulta'],
    sourceUrl: '/contact',
    sourceTitle: { hi: 'दर्शन समय एवं संपर्क', en: 'Visiting Hours & Contact' },
    includeContactAction: true,
    buildAnswer: (lang, snapshot) => {
      const { hours, address } = snapshot.contents.contact;
      if (lang === 'hi') {
        return `वेबसाइट पर उपलब्ध जानकारी के अनुसार संत सुधासागर गौशाला में दर्शन का समय:\n• ${hours.hi || hours.en}\n• स्थान: ${address.hi || address.en}\n\nकिसी विशेष अवसर या समूह भेंट से पूर्व कृपया संपर्क नंबर पर पुष्टि कर लें।`;
      }
      if (lang === 'hinglish') {
        return `Website par uplabdh jaankari ke anusaar Sant Sudhasagar Gaushala ka darshan samay:\n• ${hours.en || hours.hi}\n• Sthan: ${address.en || address.hi}\n\nGroup visit ya kisi vishesh seva ke liye pehle phone par sampark kar lein.`;
      }
      return `According to our Contact page, Sant Sudhasagar Gaushala visiting hours are:\n• ${hours.en || hours.hi}\n• Location: ${address.en || address.hi}\n\nFor group visits or arranging a special seva, please confirm beforehand by phone.`;
    },
    suggestions: {
      hi: ['गौशाला से संपर्क कैसे करें?', 'मैं गौ सेवा में कैसे सहयोग कर सकता हूँ?', 'दान कैसे करें?'],
      en: ['How can I contact the Gaushala?', 'How can I contribute to Gau Seva?', 'How can I donate?'],
      hinglish: ['Contact number kya hai?', 'Chara seva kaise karein?', 'Donation kaise karein?'],
    },
  },
  {
    id: 'seva-activities',
    category: 'activities',
    question: {
      hi: 'गौशाला में कौन-कौन सी सेवा गतिविधियाँ होती हैं?',
      en: 'What activities does the Gaushala conduct?',
      hinglish: 'Gaushala mein kaun-kaun si seva aur activities hoti hain?',
    },
    alternatives: [
      'what activities does the gaushala conduct',
      'what activities are done in gaushala',
      'what seva activities do you do',
      'seva activities',
      'gaushala activities',
      'gaushala mein kya hota hai',
      'gaushala mein kaun kaun si seva hoti hai',
      'gaushala ki seva gatividhiyan kya hain',
      'गौशाला में कौन-कौन सी सेवा गतिविधियाँ होती हैं',
      'गौशाला में क्या सेवाएँ होती हैं',
      'हमारी सेवाएँ क्या हैं',
      'सेवा गतिविधियाँ',
    ],
    intentKeywords: ['activities', 'activity', 'seva', 'सेवाएँ', 'सेवाएं', 'गतिविधियाँ', 'कार्य', 'conduct'],
    sourceUrl: '/seva',
    sourceTitle: { hi: 'हमारी सेवाएँ', en: 'Our Seva Activities' },
    buildAnswer: (lang, snapshot) => {
      const acts = snapshot.contents.seva.activities;
      if (lang === 'hi') {
        const list = acts.map((a) => `• ${a.title.hi || a.title.en}`).join('\n');
        return `संत सुधासागर गौशाला में प्रमुख रूप से निम्नलिखित सेवा कार्य संचालित किए जाते हैं:\n${list}\n\nइनमें से प्रत्येक सेवा का विस्तृत विवरण आप "हमारी सेवाएँ" (/seva) पृष्ठ पर देख सकते हैं।`;
      }
      if (lang === 'hinglish') {
        const list = acts.map((a) => `• ${a.title.en} (${a.title.hi})`).join('\n');
        return `Sant Sudhasagar Gaushala mein yeh mukhya seva activities chalayi jaati hain:\n${list}\n\nPura vivaran aap Seva Activities page (/seva) par dekh sakte hain.`;
      }
      const list = acts.map((a) => `• ${a.title.en || a.title.hi}`).join('\n');
      return `Sant Sudhasagar Gaushala conducts the following core Seva activities:\n${list}\n\nYou can read details and see field photos on the Seva Activities page (/seva).`;
    },
    suggestions: {
      hi: ['मैं गौ सेवा में कैसे सहयोग कर सकता हूँ?', 'दान कैसे करें?', 'गौशाला का परिचय बताइए'],
      en: ['How can I contribute to Gau Seva?', 'How can I donate?', 'What is this Gaushala?'],
      hinglish: ['Main gau seva kaise kar sakta hoon?', 'Donation kaise karein?', 'Gaushala ke baare mein bataiye'],
    },
  },
  {
    id: 'injured-animal-help',
    category: 'activities',
    question: {
      hi: 'घायल गाय या पशु के उपचार के लिए क्या करें?',
      en: 'How can I report or get medical help for an injured cow?',
      hinglish: 'Ghayal gaay ya pashu ke ilaj ke liye kya karein?',
    },
    alternatives: [
      'injured cow help',
      'how to report an injured cow',
      'medical help for injured animal',
      'veterinary care for injured cow',
      'ghayal gaay ke ilaj ke liye kya karein',
      'ghayal pashu ki madad kaise karein',
      'injured cow rescue sironj',
      'घायल गाय के इलाज के लिए क्या करें',
      'घायल पशु की सूचना कहाँ दें',
      'लघु पशु चिकित्सालय में इलाज',
    ],
    intentKeywords: ['injured', 'ghayal', 'घायल', 'accident', 'दुर्घटना', 'rescue', 'ilaj', 'उपचार', 'चिकित्सालय', 'veterinary'],
    sourceUrl: '/contact',
    sourceTitle: { hi: 'आपातकालीन संपर्क एवं पशु चिकित्सा', en: 'Veterinary Care & Contact' },
    includeContactAction: true,
    buildAnswer: (lang, snapshot) => {
      const phoneBlock = formatPhones(snapshot, lang);
      if (lang === 'hi') {
        return `संत सुधासागर गौशाला, सिरोंज परिसर में घायल एवं दुर्घटनाग्रस्त पशुओं के उपचार हेतु एक लघु पशु चिकित्सालय संचालित है जहाँ सिरोंज व आसपास के ग्रामीण क्षेत्रों से पशुओं को उपचार हेतु लाया जाता है।\n\nघायल पशु की सूचना या सहायता के लिए कृपया तुरंत नीचे दिए गए नंबरों पर संपर्क करें:\n${phoneBlock}`;
      }
      if (lang === 'hinglish') {
        return `Sant Sudhasagar Gaushala, Sironj mein ghayal aur accidental pashuon ke upchar ke liye Laghu Pashu Chikitsalaya chalaaya jaata hai, jahan Sironj aur aas-paas ke gaon se pashuon ko ilaj ke liye laaya jaata hai.\n\nGhayal pashu ki jaankari ya madad ke liye kripya turant in numbers par sampark karein:\n${phoneBlock}`;
      }
      return `Sant Sudhasagar Gaushala operates a Small Veterinary Dispensary in Sironj where injured and road-accident victim cattle from Sironj and surrounding villages receive medical care.\n\nTo report an injured animal or coordinate rescue assistance, please call our team directly:\n${phoneBlock}`;
    },
    suggestions: {
      hi: ['गौशाला कहाँ स्थित है?', 'गौशाला में कौन-कौन सी सेवाएँ होती हैं?', 'दान कैसे करें?'],
      en: ['Where is the Gaushala located?', 'What activities does the Gaushala conduct?', 'How can I donate?'],
      hinglish: ['Gaushala kahan sthit hai?', 'Gaushala ki seva activities kya hain?', 'Donation kaise karein?'],
    },
  },
];

const FAQ_STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'to', 'of', 'in', 'on', 'for', 'i', 'me', 'my', 'we', 'you', 'this', 'that',
  'can', 'do', 'does', 'please', 'tell', 'give', 'about', 'what', 'how', 'where', 'when',
  'kya', 'kaise', 'kahan', 'kab', 'hai', 'hain', 'hoon', 'hun', 'main', 'mein', 'aap', 'ko', 'ke', 'ki', 'ka',
  'se', 'par', 'aur', 'kar', 'sakta', 'sakte', 'karein', 'karen', 'batao', 'bataiye', 'bataye', 'kripya',
  'क्या', 'कैसे', 'कहाँ', 'है', 'हैं', 'हूँ', 'मैं', 'आप', 'को', 'के', 'की', 'का', 'से', 'में', 'कर', 'करें', 'सकता', 'बताइए', 'कृपया', 'यह',
]);

function meaningfulTokens(text: string): Set<string> {
  return new Set(tokenizeText(text).filter((t) => t.length >= 2 && !FAQ_STOP_WORDS.has(t)));
}

function tokenOverlapScore(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const tok of a) {
    if (b.has(tok)) intersection += 1;
  }
  if (intersection === 0) return 0;
  const precision = intersection / a.size;
  const recall = intersection / b.size;
  return (2 * precision * recall) / (precision + recall); // F1 similarity
}

function scoreFaq(normalizedInput: string, inputTokens: Set<string>, rawAllTokens: string[], faq: FaqDefinition): number {
  // Guard: if user asks for a specific detail outside general FAQ scope, penalize strongly
  let penalty = 0;
  for (const token of rawAllTokens) {
    if (
      UNVERIFIED_DETAIL_PENALTY_TERMS.has(token) &&
      !faq.intentKeywords.map((k) => normalizeChatText(k)).includes(token)
    ) {
      penalty += 0.45;
    }
    if (faq.specificOutOfScopeTerms?.includes(token)) {
      penalty += 0.5;
    }
  }

  // Long multi-part questions (> 16 words) usually deserve grounded retrieval + AI instead of a canned FAQ
  if (rawAllTokens.length > 16) {
    penalty += 0.25;
  }

  let bestScore = 0;
  const candidates = [
    faq.question.hi,
    faq.question.en,
    faq.question.hinglish,
    ...faq.alternatives,
  ];

  for (const phrase of candidates) {
    const normPhrase = normalizeChatText(phrase);
    if (!normPhrase) continue;

    if (normalizedInput === normPhrase) {
      bestScore = Math.max(bestScore, 1.0);
      continue;
    }

    const phraseTokens = meaningfulTokens(normPhrase);
    const f1 = tokenOverlapScore(inputTokens, phraseTokens);
    bestScore = Math.max(bestScore, f1);
  }

  // Boost slightly when normalized input directly hits strong intent keywords AND has compact phrasing
  const normIntent = faq.intentKeywords.map((k) => normalizeChatText(k));
  let intentHits = 0;
  for (const kw of normIntent) {
    if (kw.includes(' ')) {
      if (normalizedInput.includes(kw)) intentHits += 1;
    } else if (inputTokens.has(kw)) {
      intentHits += 1;
    }
  }

  if (intentHits >= 2 && inputTokens.size <= 5) {
    bestScore = Math.max(bestScore, 0.78);
  } else if (intentHits >= 1 && bestScore >= 0.55) {
    bestScore = Math.min(1, bestScore + 0.12);
  }

  return Math.max(0, Number((bestScore - penalty).toFixed(3)));
}

/**
 * Matches a visitor query against curated FAQs using normalized phrasing & F1 similarity.
 * Returns null if best confidence is below the configured threshold (default 0.68).
 */
export function matchFaq(
  message: string,
  language: ChatLanguage,
  snapshot: PublicDataSnapshot,
  threshold = 0.68,
): FaqMatchResult | null {
  const normalizedInput = normalizeChatText(message);
  if (!normalizedInput) return null;

  const rawAllTokens = tokenizeText(normalizedInput);
  const inputTokens = meaningfulTokens(normalizedInput);
  if (inputTokens.size === 0 && rawAllTokens.length === 0) return null;

  let winner: { faq: FaqDefinition; score: number } | null = null;
  for (const faq of CURATED_FAQS) {
    const score = scoreFaq(normalizedInput, inputTokens, rawAllTokens, faq);
    if (!winner || score > winner.score) {
      winner = { faq, score };
    }
  }

  if (!winner || winner.score < threshold) {
    return null;
  }

  const { faq, score } = winner;
  const sourceTitle = language === 'en' ? faq.sourceTitle.en : faq.sourceTitle.hi;

  return {
    faqId: faq.id,
    category: faq.category,
    confidence: score,
    answer: faq.buildAnswer(language, snapshot),
    sources: [{ title: sourceTitle, url: faq.sourceUrl }],
    suggestions: faq.suggestions[language],
    contact: faq.includeContactAction ? buildVerifiedContactAction(snapshot) : null,
  };
}
