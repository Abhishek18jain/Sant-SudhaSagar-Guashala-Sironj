import type {
  ContentMap,
  GalleryCategory,
  LocalizedString,
  MediaAsset,
  SiteSettings,
} from '@jeevdaya/shared';

function staticImg(url: string, hiAlt: string, enAlt: string): MediaAsset {
  return {
    url,
    publicId: '',
    provider: 'static',
    alt: { hi: hiAlt, en: enAlt },
    managed: false,
  };
}

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: {
    hi: 'संत सुधासागर गौशाला, सिरोंज',
    en: 'Sant Sudhasagar Gaushala, Sironj',
  },
  tagline: {
    hi: 'एक गाय का दान, सौ कल्याण — जीवदया एवं गौसेवा केंद्र',
    en: 'Serving Abandoned & Injured Cattle with Compassion — Jeev Daya',
  },
  defaultLanguage: 'hi',
  metaDescription: {
    hi: 'संत सुधासागर गौशाला (जिनोदय जीवदया केंद्र), सिरोंज, जिला विदिशा (म.प्र.) — निराश्रित एवं घायल गौवंश की सेवा, चिकित्सा, आश्रय और संरक्षण।',
    en: 'Sant Sudhasagar Gaushala (Jinoday Jeev Daya Kendra), Sironj, Vidisha, MP — shelter, veterinary care, nutrition, and compassionate protection for abandoned and injured cattle.',
  },
  ogImage: staticImg(
    '/media/legacy/hero-banner.jpg',
    'संत सुधासागर गौशाला, सिरोंज',
    'Sant Sudhasagar Gaushala, Sironj',
  ),
};

export const DEFAULT_CONTENT: ContentMap = {
  home: {
    hero: {
      eyebrow: {
        hi: 'संत सुधासागर गौशाला · सिरोंज, जिला विदिशा (म.प्र.)',
        en: 'Sant Sudhasagar Gaushala · Sironj, Vidisha (M.P.)',
      },
      title: {
        hi: 'एक गाय का दान, सौ कल्याण।',
        en: 'Shelter, Healing & Compassion for Every Life.',
      },
      subtitle: {
        hi: 'गौदान से ना केवल दानकर्ता को पुण्य प्राप्त होता है, बल्कि उसका लाभ अनेक स्तरों पर समाज को मिलता है — पर्यावरण, किसान, आस्था और आत्मनिर्भरता सबको।',
        en: 'Caring for abandoned and injured cattle uplifts not only the giver, but society at large — nurturing nature, agriculture, spiritual values, and community self-reliance.',
      },
      image: staticImg(
        '/media/legacy/hero-banner.jpg',
        'संत सुधासागर गौशाला, सिरोंज — मुख्य बैनर',
        'Sant Sudhasagar Gaushala, Sironj — Official Banner',
      ),
    },
    intro: {
      title: {
        hi: 'जिनोदय जीवदया केंद्र से संत सुधासागर गौशाला तक',
        en: 'From Jinoday Jeev Daya Kendra to Sant Sudhasagar Gaushala',
      },
      body: {
        hi: 'संत सुधासागर गौशाला की नींव सन् 2017 में ज़िनोदय जीवदया केंद्र के रूप में रखी गई थी। मुनि पुंगव निर्यापक श्रमण 108 सुधासागर जी के आशीर्वाद से यह संस्था निराश्रित व घायल गौवंश के आश्रय, चिकित्सा और प्रेममय सेवा का केंद्र बन चुकी है।',
        en: 'Founded in 2017 as Jinoday Jeev Daya Kendra and blessed by Muni Pungav Niryapak Shraman 108 Sudhasagar Ji, Sant Sudhasagar Gaushala in Sironj provides lifelong shelter, veterinary care, nutritious feed, and compassion to abandoned and injured cattle.',
      },
    },
    stats: {
      // Seeded hidden by default until trustees confirm current verified figures in Admin -> Content -> Home
      visible: false,
      note: {
        hi: 'संदर्भ हेतु पुरानी वेबसाइट पर प्रदर्शित आँकड़े (कृपया अद्यतन व सत्यापित आँकड़ों की पुष्टि करें)',
        en: 'Figures carried over from the legacy website; please review and verify in Admin before publishing.',
      },
      items: [
        { value: '230+', label: { hi: 'वर्तमान में आश्रित गौवंश', en: 'Cattle Currently Sheltered' } },
        { value: '500+', label: { hi: 'गायों को आश्रय मिला', en: 'Cows Sheltered' } },
        { value: '480+', label: { hi: 'बीमारियों से उपचारित', en: 'Treated & Recovered' } },
        { value: '50+', label: { hi: 'गौ तृप्ति अभियान', en: 'Gau Tripti Drives' } },
      ],
    },
    helpWays: {
      title: {
        hi: 'आप कैसे सहायता कर सकते हैं?',
        en: 'How You Can Support Gau Seva',
      },
      items: [
        {
          title: { hi: 'गौ गोद सेवा', en: 'Sponsor a Cow' },
          body: {
            hi: 'किसी एक निराश्रित गौवंश के चारे व देखभाल के लिए सहयोग कर आप प्रत्यक्ष सेवा से जुड़ सकते हैं।',
            en: 'Support the monthly nourishment and veterinary care of a sheltered cow.',
          },
          link: 'donate',
        },
        {
          title: { hi: 'मासिक सहयोग', en: 'Monthly Contribution' },
          body: {
            hi: 'आपका नियमित मासिक सहयोग गौशाला में प्रतिदिन के चारे, जल व चिकित्सा व्यवस्था को सुचारु रखता है।',
            en: 'Regular monthly contributions sustain daily fodder, clean water, and medical supplies.',
          },
          link: 'donate',
        },
        {
          title: { hi: 'एक दिन का चारा सेवा', en: 'Feed for a Day' },
          body: {
            hi: 'परिवार के शुभ अवसरों पर गौशाला के सभी गौवंश के एक दिन के पौष्टिक आहार में सहभागी बनें।',
            en: 'Mark a family occasion by sponsoring a full day of nutritious meals for all sheltered cattle.',
          },
          link: 'donate',
        },
        {
          title: { hi: 'स्वयंसेवक बनें', en: 'Volunteer Your Time' },
          body: {
            hi: 'गौसेवा, प्राथमिक उपचार, शीतकालीन औषधीय लड्डू वितरण व जन-जागरूकता अभियानों में हाथ बटाएँ।',
            en: 'Join our volunteers in daily care, rescue assistance, winter laddoo drives, and awareness.',
          },
          link: 'volunteer',
        },
      ],
    },
    ctaBand: {
      title: {
        hi: 'हमारे कार्य में सहभागी बनें',
        en: 'Stand with Us in Protecting Voiceless Lives',
      },
      body: {
        hi: 'आपका छोटा सा सहयोग गौ सेवा के महान कार्य में बहुत बड़ा योगदान बन सकता है। बैंक हस्तांतरण या प्रत्यक्ष संपर्क के माध्यम से सेवा में जुड़ें।',
        en: 'Even a modest contribution goes a long way toward feeding, sheltering, and healing injured cattle in Sironj.',
      },
    },
  },

  about: {
    hero: {
      title: {
        hi: 'गौशाला का संक्षिप्त परिचय',
        en: 'About Sant Sudhasagar Gaushala',
      },
      subtitle: {
        hi: 'निराश्रित एवं घायल गौवंश की सेवा, चिकित्सा और संरक्षण को समर्पित सिरोंज का जीवदया केंद्र।',
        en: 'A community-led sanctuary in Sironj, Madhya Pradesh dedicated to sheltering, healing, and protecting cattle.',
      },
      image: staticImg(
        '/media/legacy/gaushala/sanctuary-gate.jpg',
        'संत सुधासागर गौशाला प्रवेश द्वार',
        'Entrance gate of Sant Sudhasagar Gaushala',
      ),
    },
    intro: {
      title: {
        hi: 'हमारी स्थापना और सेवा कार्य',
        en: 'Our Foundation & On-Ground Work',
      },
      body: {
        hi: `संत सुधासागर गौशाला की नींव सन् 2017 में रखी गई थी, जो कि ज़िनोदय जीवदया केंद्र के रूप में जानी जाती थी। बाद में मुनि पुंगव निर्यापक श्रमण 108 सुधासागर जी के आशीर्वाद से संस्था ने फलना शुरू किया, तो सिरोंज समाज ने संस्था का नाम संत सुधासागर गौशाला कर दिया।

गौशाला में वर्तमान में लगभग 230 गौवंश निवास करते हैं, जो कि निराश्रित व घायल गौवंश थे जिन्हें इलाज हेतु लाया गया था।

संस्था ने लंपी वायरस के दौरान पूरे जिले भर में लगभग 5000 गौवंश को स्वयं व लगभग 15000 गौवंश को अन्य के माध्यम से वैक्सीन लगाने का कार्य किया था।

सतत 8 वर्षों से संस्था ठंड के मौसम में सभी निराश्रित पशुओं को हर हफ्ते औषधि युक्त लड्डू खिलाने का कार्य भी करती रही है। संस्था समय-समय पर निराश्रित पशुओं को रेडियम बेल्ट पहनाने का कार्य भी करती रही है जिससे रात्रि दुर्घटनाओं से बचाव हो सके।

विगत 3 वर्षों में संस्था ने लगभग 1000 पेड़ लगाकर पर्यावरण को बचाने में सहयोग दिया है। संस्था ने एक लघु पशु चिकित्सालय का शुभारम्भ भी किया है जिसमें रोजाना घायल व एक्सीडेंटल पशुओं को उपचार हेतु आसपास के सभी ग्रामीण व शहर से लाया जाता है। गौशाला में उचित उपचार हेतु टीम सदा तत्पर है।

आज यह गौशाला सैकड़ों गौवंश का परिवार बन चुकी है जहाँ उन्हें चिकित्सा, भोजन, आश्रय और प्रेम मिलता है।`,
        en: `Sant Sudhasagar Gaushala was founded in 2017 as Jinoday Jeev Daya Kendra. With the blessings of Muni Pungav Niryapak Shraman 108 Sudhasagar Ji, the work flourished and the Sironj community named the sanctuary Sant Sudhasagar Gaushala.

The Gaushala currently cares for approximately 230 cattle — abandoned or injured animals who were brought in for medical treatment and given a permanent, loving home.

During the Lumpy Skin Disease outbreak, volunteers directly vaccinated roughly 5,000 cattle across the district and coordinated vaccination for approximately 15,000 more through community partners.

For 8 consecutive years, the organization has distributed weekly herbal-medicinal laddoos to stray cattle throughout the winter months, and regularly fits reflective radium belts on free-roaming cattle to prevent night-time road accidents.

Over the past 3 years, the Gaushala has also planted approximately 1,000 trees to support the local environment, and inaugurated a small veterinary dispensary where injured and accident-victim animals from Sironj and surrounding villages receive prompt treatment.`,
      },
    },
    story: {
      title: {
        hi: 'हमारी कहानी',
        en: 'Our Story',
      },
      body: {
        hi: 'जीवदया गौशाला की शुरुआत कुछ समर्पित व्यक्तियों ने बेसहारा गौमाताओं को एक सुरक्षित और प्रेममय घर देने के उद्देश्य से की थी। समय के साथ यह एक जन-आंदोलन बन गया, जिसमें समाज के अनेक लोग जुड़े और सैकड़ों गायों का जीवन सुधरा।',
        en: 'What began with a handful of devoted citizens determined to give abandoned cows a safe and compassionate refuge has grown into a community movement supported by families across Sironj and beyond.',
      },
    },
    values: {
      title: { hi: 'हमारे मूल्य', en: 'Our Core Values' },
      items: [
        {
          title: { hi: 'सेवा', en: 'Selfless Service (Seva)' },
          body: {
            hi: 'हम निष्काम सेवा में विश्वास रखते हैं।',
            en: 'We believe in humble, selfless service without expectation.',
          },
        },
        {
          title: { hi: 'समर्पण', en: 'Dedication (Samarpan)' },
          body: {
            hi: 'हर कार्य में पूर्ण श्रद्धा और समर्पण।',
            en: 'Every rescue, meal, and treatment is carried out with full devotion.',
          },
        },
        {
          title: { hi: 'संस्कृति', en: 'Heritage (Sanskriti)' },
          body: {
            hi: 'सनातन मूल्यों व जीवदया का पालन और प्रचार-प्रसार।',
            en: 'Upholding and sharing timeless cultural values of ahimsa and compassion for all living beings.',
          },
        },
      ],
    },
    reasons: {
      title: { hi: 'हमसे जुड़ने के कारण', en: 'Why People Join Us' },
      items: [
        {
          title: { hi: 'निष्काम सेवा', en: 'Selfless Care' },
          body: {
            hi: 'हम पूरी श्रद्धा से बिना किसी स्वार्थ के गौसेवा करते हैं।',
            en: 'Volunteer-driven care rooted purely in compassion and transparency.',
          },
        },
        {
          title: { hi: 'प्राकृतिक जीवनशैली', en: 'Natural Living' },
          body: {
            hi: 'हम जैविक खेती और प्राकृतिक उत्पादों को बढ़ावा देते हैं।',
            en: 'Promoting organic farming and sustainable coexistence with nature.',
          },
        },
        {
          title: { hi: 'समर्पित टीम', en: 'Dedicated Volunteers' },
          body: {
            hi: 'हमारी टीम पूरी लगन और प्रेम से कार्य करती है।',
            en: 'Local volunteers ready day and night to attend injured animals.',
          },
        },
        {
          title: { hi: 'आध्यात्मिक संतुलन', en: 'Inner Peace' },
          body: {
            hi: 'गौसेवा करने से मानसिक शांति और आत्मिक शुद्धता मिलती है।',
            en: 'Serving voiceless beings brings lasting peace and spiritual grounding.',
          },
        },
      ],
    },
    photos: {
      caption: {
        hi: 'हमारी समर्पित टीम जो हर दिन गौसेवा और घायल पशुओं के उपचार में लगी रहती है।',
        en: 'Our dedicated volunteers engaged daily in shelter care and emergency animal rescue.',
      },
      images: [
        staticImg(
          '/media/legacy/about-team-1.jpg',
          'पशु चिकित्सा एम्बुलेंस के साथ गौशाला टीम',
          'Gaushala volunteers alongside the animal rescue ambulance',
        ),
        staticImg(
          '/media/legacy/about-team-2.jpg',
          'संत सुधासागर गौशाला स्वयंसेवक समूह',
          'Sant Sudhasagar Gaushala volunteer team',
        ),
      ],
    },
  },

  mission: {
    hero: {
      title: {
        hi: 'जीवदया एवं हमारा मिशन',
        en: 'Jeev Daya & Our Mission',
      },
      subtitle: {
        hi: 'अहिंसा, करुणा और प्रत्यक्ष सेवा — बेसहारा गौवंश को सुरक्षित जीवन, उपचार और सम्मान दिलाना।',
        en: 'Compassion in action — providing shelter, emergency medical care, and dignity to abandoned cattle.',
      },
      image: staticImg(
        '/media/legacy/gaushala/herd-grazing.jpg',
        'संत सुधासागर गौशाला में गौवंश',
        'Cattle herd resting peacefully at Sant Sudhasagar Gaushala',
      ),
    },
    intro: {
      title: {
        hi: 'हमारी संस्था का उद्देश्य',
        en: 'Purpose of Jeev Daya',
      },
      body: {
        hi: 'हमारी संस्था का उद्देश्य परित्यक्त, निराश्रित व घायल गौ माता की सेवा करना है। हम जैविक व सात्विक जीवन को बढ़ावा देते हैं और समाज में जीवदया के संस्कार को सुदृढ़ करते हैं।',
        en: 'Our purpose is to shelter, nurse, and protect abandoned and injured cows while encouraging organic, sattvic living and cultivating a deep sense of Jeev Daya (compassion toward all living beings) across the community.',
      },
    },
    points: {
      title: { hi: 'हमारा मिशन', en: 'Four Pillars of Our Mission' },
      items: [
        {
          title: { hi: 'बेसहारा व बीमार गायों को आश्रय देना', en: 'Refuge for Abandoned & Sick Cattle' },
          body: {
            hi: 'सड़कों पर घायल, वृद्ध या परित्यक्त गौवंश को सुरक्षित आश्रय, लघु पशु चिकित्सालय में उपचार और आजीवन देखभाल प्रदान करना।',
            en: 'Rescuing injured, elderly, and abandoned cattle and providing them with timely veterinary treatment and safe lifelong shelter.',
          },
        },
        {
          title: { hi: 'जैविक खेती को बढ़ावा देना (गोबर व गोमूत्र से)', en: 'Promoting Organic Farming' },
          body: {
            hi: 'गाय के गोबर और गोमूत्र के उपयोग से रासायनिक-मुक्त, टिकाऊ और प्राकृतिक कृषि को प्रोत्साहित करना।',
            en: 'Encouraging chemical-free, sustainable agriculture through natural cow-based organic inputs.',
          },
        },
        {
          title: { hi: 'सनातन संस्कृति व गौमहिमा का प्रचार', en: 'Preserving Cultural Values & Jeev Daya' },
          body: {
            hi: 'जीवदया, अहिंसा और गौ-संरक्षण के भारतीय सांस्कृतिक मूल्यों को नई पीढ़ी तक पहुँचाना।',
            en: 'Passing on India’s enduring heritage of ahimsa, compassion, and reverence for cattle to younger generations.',
          },
        },
        {
          title: { hi: 'आमजन को गौसेवा से जोड़ना', en: 'Community Participation in Gau Seva' },
          body: {
            hi: 'शीतकालीन औषधीय लड्डू वितरण, रेडियम बेल्ट सुरक्षा अभियान, वृक्षारोपण और स्थानीय सेवा कार्यों में नागरिकों की सहभागिता बढ़ाना।',
            en: 'Engaging citizens in seasonal medicinal laddoo drives, night-time reflective belt safety drives, tree plantation, and regular shelter visits.',
          },
        },
      ],
    },
    whyGauSeva: {
      title: { hi: 'गौ सेवा क्यों आवश्यक है?', en: 'Why Gau Seva Matters' },
      body: {
        hi: 'गाय केवल एक पशु नहीं, बल्कि सनातन संस्कृति की आत्मा है। भारतीय परंपरा में गौवंश को पोषण, कृषि, पर्यावरण संतुलन और करुणा का आधार माना गया है।',
        en: 'In Indian tradition, the cow is far more than livestock — she represents compassion, ecological harmony, nourishment, and rural self-reliance.',
      },
      quote: {
        text: { hi: '“गावो विश्वस्य मातरः।”', en: '“Gāvo Viśvasya Mātaraḥ.”' },
        meaning: {
          hi: 'वेदों में गाय को समस्त विश्व की माता कहा गया है।',
          en: 'Ancient Vedic wisdom reveres the cow as a nurturing mother to the world.',
        },
      },
      points: [
        { hi: 'गाय के गोबर और मूत्र से जैविक खेती एवं मृदा संवर्धन', en: 'Enriches soil fertility and supports natural organic farming' },
        { hi: 'गाय के स्पर्श और सान्निध्य से मानसिक शांति', en: 'Caring for and being around cows brings calm and mental peace' },
        { hi: 'गौसेवा और जीवदया से पुण्य एवं आत्मिक संतोष की प्राप्ति', en: 'Selfless service to voiceless beings cultivates inner fulfilment and merit' },
      ],
    },
  },

  seva: {
    hero: {
      title: { hi: 'हमारी सेवाएँ', en: 'Our Seva Activities' },
      subtitle: {
        hi: 'प्रतिदिन के पौष्टिक आहार से लेकर पशु चिकित्सा, सुरक्षित आश्रय और जन-जागरूकता तक।',
        en: 'From daily nutritious feeding and veterinary rescue to clean shelter and community awareness.',
      },
      image: staticImg(
        '/media/legacy/gaushala/cow-feeding.jpg',
        'गौशाला में दैनिक चारा सेवा',
        'Daily cow feeding at Sant Sudhasagar Gaushala',
      ),
    },
    activities: [
      {
        title: { hi: 'दैनिक पौष्टिक आहार सेवा', en: 'Daily Cow Feeding' },
        body: {
          hi: 'गौशाला में आश्रित सभी गौवंश के लिए हर दिन स्वच्छ, ताज़ा और पौष्टिक हरे व सूखे चारे की नियमित व्यवस्था की जाती है।',
          en: 'Every sheltered cow receives fresh, nutritious green and dry fodder daily, along with winter herbal-medicinal laddoos for stray cattle.',
        },
        image: staticImg('/media/legacy/gaushala/cow-feeding.jpg', 'दैनिक गौ आहार सेवा', 'Daily cow feeding'),
      },
      {
        title: { hi: 'पशु चिकित्सा एवं उपचार', en: 'Veterinary Care' },
        body: {
          hi: 'नियमित चिकित्सा जांच, लघु पशु चिकित्सालय में घायल व एक्सीडेंटल पशुओं का तुरंत इलाज और टीकाकरण कार्य।',
          en: 'Regular health checkups, vaccinations, and immediate care at our veterinary dispensary for injured and accident-victim cattle from Sironj and nearby villages.',
        },
        image: staticImg('/media/legacy/gaushala/vet-care.jpg', 'पशु चिकित्सा सेवा', 'Veterinary care and treatment'),
      },
      {
        title: { hi: 'स्वच्छ एवं सुरक्षित आश्रय', en: 'Clean Shelter' },
        body: {
          hi: 'निराश्रित गौवंश के लिए स्वच्छ, हवादार और मौसम के अनुकूल सुरक्षित निवास स्थान की व्यवस्था।',
          en: 'Clean, shaded, and weather-protected sheds designed to keep rescued cattle and young calves safe and comfortable year-round.',
        },
        image: staticImg('/media/legacy/gaushala/shelter-shed.jpg', 'स्वच्छ गौशाला आश्रय', 'Clean cattle shelter shed'),
      },
      {
        title: { hi: 'स्वच्छ जल एवं जल संचयन', en: 'Water Management' },
        body: {
          hi: 'गायों के लिए निरंतर स्वच्छ पेयजल और परिसर में जल संचयन की समुचित व्यवस्था।',
          en: 'Continuous access to clean drinking water troughs across the shelter alongside responsible water conservation practices.',
        },
        image: staticImg('/media/legacy/gaushala/mother-calf.jpg', 'गाय व बछड़े की देखभाल', 'Mother cow and calf care'),
      },
      {
        title: { hi: 'गौ संरक्षण एवं जागरूकता', en: 'Gau Education & Safety Drives' },
        body: {
          hi: 'स्कूलों व समाज में गौ संरक्षण जागरूकता कार्यक्रम, रात्रि सुरक्षा हेतु रेडियम बेल्ट अभियान तथा साप्ताहिक औषधीय लड्डू वितरण।',
          en: 'School and community awareness programs on cow protection, reflective radium belt drives to prevent night road accidents, and winter care campaigns.',
        },
        image: staticImg('/media/legacy/gaushala/laddoo-campaign.jpg', 'औषधीय लड्डू एवं जागरूकता अभियान', 'Medicinal laddoo and awareness campaign'),
      },
      {
        title: { hi: 'जैविक खेती एवं पर्यावरण संरक्षण', en: 'Organic Farming & Tree Plantation' },
        body: {
          hi: 'गौमूत्र व गोबर से जैविक खेती को बढ़ावा देना तथा वृक्षारोपण के माध्यम से पर्यावरण संरक्षण में सहयोग।',
          en: 'Encouraging natural organic farming using cow dung and gomutra, complemented by large-scale local tree plantation drives.',
        },
        image: staticImg('/media/legacy/gaushala/open-pasture.jpg', 'प्राकृतिक परिवेश में गौवंश', 'Cattle in open natural pasture'),
      },
    ],
  },

  contact: {
    address: {
      hi: 'संत सुधासागर गौशाला, सिरोंज, जिला विदिशा, मध्य प्रदेश',
      en: 'Sant Sudhasagar Gaushala, Sironj, District Vidisha, Madhya Pradesh, India',
    },
    phones: [
      { label: { hi: 'आयुष जैन (गौसेवा संपर्क)', en: 'Ayush Jain (Primary Contact)' }, number: '+91 8827311747' },
      { label: { hi: 'दिव्यांश जैन (सचिव)', en: 'Divyansh Jain (Secretary)' }, number: '+91 9826738542' },
      { label: { hi: 'नरेंद्र जैन (सह सचिव)', en: 'Narendra Jain (Joint Secretary)' }, number: '+91 9669934466' },
    ],
    email: 'Jinodayjeevdayakendrasironj@gmail.com',
    hours: {
      hi: 'प्रातः 7:00 से सायं 7:00 (प्रतिदिन)',
      en: '7:00 AM – 7:00 PM (Open Daily)',
    },
    // Leave blank until the trust supplies a verified Google Maps embed URL from Google Maps -> Share -> Embed
    mapEmbedUrl: '',
  },

  donation: {
    intro: {
      title: {
        hi: 'हमारे कार्य में सहभागी बनें',
        en: 'Support Sant Sudhasagar Gaushala',
      },
      body: {
        hi: 'आपका छोटा सा सहयोग गौ सेवा के महान कार्य में बहुत बड़ा योगदान बन सकता है। कृपया नीचे दिए गए आधिकारिक बैंक खाते के माध्यम से सीधे सहयोग राशि हस्तांतरित करें और रसीद या विवरण हेतु WhatsApp पर संपर्क करें।',
        en: 'Your contribution directly supports daily fodder, shelter upkeep, and veterinary treatment for rescued cattle. Please transfer directly to the official bank account below and share the transaction reference via WhatsApp or phone for confirmation.',
      },
    },
    bank: {
      bankName: { hi: 'स्टेट बैंक ऑफ इंडिया', en: 'State Bank of India (SBI)' },
      accountName: {
        hi: 'श्री दिगंबर जैन अतिशय क्षेत्र नसियां, सिरोंज',
        en: 'Shri Digambar Jain Atishay Kshetra Nasiyan, Sironj',
      },
      accountNumber: '37901148805',
      ifsc: 'SBIN0030077',
      branch: { hi: 'सिरोंज, जिला विदिशा (म.प्र.)', en: 'Sironj, Dist. Vidisha (M.P.)' },
    },
    instructions: [
      {
        hi: 'ऊपर दिए गए आधिकारिक बैंक विवरण (NEFT / IMPS / RTGS) का उपयोग कर सीधे सहयोग राशि भेजें।',
        en: 'Transfer your contribution directly via NEFT, IMPS, or RTGS using the verified bank details above.',
      },
      {
        hi: 'सहयोग भेजने के बाद कृपया नाम, राशि व ट्रांजैक्शन संदर्भ हमारे WhatsApp नंबर (+91 8827311747) पर साझा करें।',
        en: 'After transferring, please share your name, amount, and transaction reference on WhatsApp (+91 8827311747) so the committee can acknowledge it.',
      },
      {
        hi: 'यह वेबसाइट ऑनलाइन पेमेंट प्रोसेस नहीं करती; सभी दान सीधे ट्रस्ट के बैंक खाते में प्राप्त होते हैं।',
        en: 'This website does not process online card/gateway payments directly; all donations go straight to the official bank account.',
      },
    ],
    contacts: [
      { name: { hi: 'दिव्यांश जैन', en: 'Divyansh Jain' }, phone: '+91-9826738542' },
      { name: { hi: 'नरेंद्र जैन', en: 'Narendra Jain' }, phone: '+91-9669934466' },
      { name: { hi: 'आयुष जैन', en: 'Ayush Jain' }, phone: '+91-8827311747' },
    ],
    whatsapp: {
      qr: staticImg(
        '/media/legacy/whatsapp-qr.jpg',
        'WhatsApp संपर्क QR कोड (आयुष जैन)',
        'WhatsApp Contact QR Code (Ayush Jain)',
      ),
      link: 'https://wa.me/918827311747',
      label: {
        hi: 'WhatsApp पर जुड़ने के लिए QR स्कैन करें या नीचे क्लिक करें (यह संपर्क QR है, UPI पेमेंट QR नहीं)',
        en: 'Scan or click to message on WhatsApp for donation assistance (Contact QR, not a UPI payment QR)',
      },
    },
    upi: {
      qr: null,
      id: '',
    },
  },

  social: {
    facebook: 'https://www.facebook.com/share/16Dk33B53v/',
    instagram: 'https://www.instagram.com/sudhasagar_gaushala',
    whatsappGroup: 'https://chat.whatsapp.com/DNwFV7ncaonIOsKg8uYugs',
    youtube: '',
  },

  privacy: {
    title: {
      hi: 'गोपनीयता नीति',
      en: 'Privacy Policy',
    },
    body: {
      hi: `संत सुधासागर गौशाला (जिनोदय जीवदया केंद्र), सिरोंज आपकी गोपनीयता का सम्मान करती है।

1. हम कौन-सी जानकारी एकत्र करते हैं
जब आप हमारी वेबसाइट पर संपर्क फ़ॉर्म भरते हैं, तो हम केवल वही विवरण (नाम, फ़ोन नंबर, ईमेल और संदेश) सुरक्षित रखते हैं जो आप स्वेच्छा से साझा करते हैं। स्पैम से बचाव हेतु अनुरोध का अनाम (हैश किया गया) IP रिकॉर्ड सीमित समय के लिए रखा जाता है।

2. जानकारी का उपयोग
आपकी जानकारी का उपयोग केवल आपके प्रश्न, स्वयंसेवा या गौसेवा सहयोग संबंधी अनुरोध का उत्तर देने के लिए किया जाता है। हम किसी भी व्यक्तिगत डेटा को किसी तृतीय पक्ष को बेचते या साझा नहीं करते।

3. कुकीज़ और भाषा चयन
हम आपकी चुनी हुई भाषा (हिन्दी/अंग्रेज़ी) को ब्राउज़र में सहेजने हेतु स्थानीय स्टोरेज का उपयोग करते हैं। एडमिन लॉगिन के लिए सुरक्षित HTTP-only सत्र कुकी का उपयोग किया जाता है।

4. संपर्क
गोपनीयता संबंधी किसी भी प्रश्न या अपना संपर्क रिकॉर्ड हटवाने हेतु कृपया Jinodayjeevdayakendrasironj@gmail.com पर ईमेल करें।`,
      en: `Sant Sudhasagar Gaushala (Jinoday Jeev Daya Kendra), Sironj respects your privacy.

1. Information We Collect
When you submit our contact form, we collect only the details you voluntarily provide (your name, phone number, email address, and message). To protect against spam, a one-way hashed form of the request IP is logged internally.

2. How We Use Information
We use your contact details solely to respond to your inquiry, volunteer request, or donation assistance message. We never sell, rent, or trade your personal information to third parties.

3. Cookies & Local Preferences
Your language preference (Hindi or English) is stored locally in your browser. Administrative sign-in uses a secure, HTTP-only session cookie strictly for authentication.

4. Contact Us
For any privacy questions or to request removal of a contact inquiry, please email Jinodayjeevdayakendrasironj@gmail.com.`,
    },
  },
};

export interface SeedTeamMember {
  name: LocalizedString;
  designation: LocalizedString;
  photo: MediaAsset;
  photoPosition: string;
  order: number;
}

/** All 21 verified team members from legacy views/pages/team.ejs with top-aligned portrait framing */
export const DEFAULT_TEAM_MEMBERS: SeedTeamMember[] = [
  { name: { hi: 'श्री महेंद्र जी जैन', en: 'Shri Mahendra Ji Jain' }, designation: { hi: 'अध्यक्ष', en: 'President' }, photo: staticImg('/media/legacy/team/mahendra-jain.jpg', 'श्री महेंद्र जी जैन', 'Shri Mahendra Ji Jain'), photoPosition: 'center 42%', order: 1 },
  { name: { hi: 'श्रीमान दिव्यांश जैन', en: 'Divyansh Jain' }, designation: { hi: 'सचिव', en: 'Secretary' }, photo: staticImg('/media/legacy/team/divyansh-jain.jpg', 'श्रीमान दिव्यांश जैन', 'Divyansh Jain'), photoPosition: 'center top', order: 2 },
  { name: { hi: 'श्रीमान पंकज जैन', en: 'Pankaj Jain' }, designation: { hi: 'कोषाध्यक्ष', en: 'Treasurer' }, photo: staticImg('/media/legacy/team/pankaj-jain.jpg', 'श्रीमान पंकज जैन', 'Pankaj Jain'), photoPosition: 'center 18%', order: 3 },
  { name: { hi: 'श्री राजकुमार जी जैन', en: 'Shri Rajkumar Ji Jain' }, designation: { hi: 'उपाध्यक्ष', en: 'Vice President' }, photo: staticImg('/media/legacy/team/rajkumar-jain.jpg', 'श्री राजकुमार जी जैन', 'Shri Rajkumar Ji Jain'), photoPosition: 'center top', order: 4 },
  { name: { hi: 'श्री शैलेश जैन', en: 'Shri Shailesh Jain' }, designation: { hi: 'उपाध्यक्ष', en: 'Vice President' }, photo: staticImg('/media/legacy/team/shailesh-jain.jpg', 'श्री शैलेश जैन', 'Shri Shailesh Jain'), photoPosition: 'center top', order: 5 },
  { name: { hi: 'श्री विवेक जैन', en: 'Shri Vivek Jain' }, designation: { hi: 'उपाध्यक्ष', en: 'Vice President' }, photo: staticImg('/media/legacy/team/vivek-jain.jpg', 'श्री विवेक जैन', 'Shri Vivek Jain'), photoPosition: 'center top', order: 6 },
  { name: { hi: 'श्री आकाश जैन', en: 'Shri Akash Jain' }, designation: { hi: 'उपाध्यक्ष', en: 'Vice President' }, photo: staticImg('/media/legacy/team/akash-jain.jpg', 'श्री आकाश जैन', 'Shri Akash Jain'), photoPosition: 'center top', order: 7 },
  { name: { hi: 'श्री मयंक जैन', en: 'Shri Mayank Jain' }, designation: { hi: 'उपाध्यक्ष', en: 'Vice President' }, photo: staticImg('/media/legacy/team/mayank-jain.jpg', 'श्री मयंक जैन', 'Shri Mayank Jain'), photoPosition: 'center top', order: 8 },
  { name: { hi: 'श्री नितिन जैन', en: 'Shri Nitin Jain' }, designation: { hi: 'उपाध्यक्ष', en: 'Vice President' }, photo: staticImg('/media/legacy/team/nitin-jain.jpg', 'श्री नितिन जैन', 'Shri Nitin Jain'), photoPosition: 'center top', order: 9 },
  { name: { hi: 'नरेंद्र जैन', en: 'Narendra Jain' }, designation: { hi: 'सह सचिव', en: 'Joint Secretary' }, photo: staticImg('/media/legacy/team/narendra-jain.jpg', 'नरेंद्र जैन', 'Narendra Jain'), photoPosition: 'center top', order: 10 },
  { name: { hi: 'दीपेश जैन', en: 'Dipesh Jain' }, designation: { hi: 'सह सचिव', en: 'Joint Secretary' }, photo: staticImg('/media/legacy/team/dipesh-jain.jpg', 'दीपेश जैन', 'Dipesh Jain'), photoPosition: 'center top', order: 11 },
  { name: { hi: 'आशीष जैन', en: 'Ashish Jain' }, designation: { hi: 'सह सचिव', en: 'Joint Secretary' }, photo: staticImg('/media/legacy/team/ashish-jain.jpg', 'आशीष जैन', 'Ashish Jain'), photoPosition: 'center top', order: 12 },
  { name: { hi: 'अंशुल जैन', en: 'Anshul Jain' }, designation: { hi: 'मीडिया प्रभारी', en: 'Media In-Charge' }, photo: staticImg('/media/legacy/team/anshul-media-jain.jpg', 'अंशुल जैन', 'Anshul Jain'), photoPosition: 'center top', order: 13 },
  { name: { hi: 'अंकुर जैन', en: 'Ankur Jain' }, designation: { hi: 'मीडिया प्रभारी', en: 'Media In-Charge' }, photo: staticImg('/media/legacy/team/ankur-jain.jpg', 'अंकुर जैन', 'Ankur Jain'), photoPosition: 'center top', order: 14 },
  { name: { hi: 'आयुष जैन', en: 'Ayush Jain' }, designation: { hi: 'गौसेवक', en: 'Gau Sevak' }, photo: staticImg('/media/legacy/team/ayush-jain.jpg', 'आयुष जैन', 'Ayush Jain'), photoPosition: 'center top', order: 15 },
  { name: { hi: 'संवेग जैन', en: 'Samveg Jain' }, designation: { hi: 'गौसेवक', en: 'Gau Sevak' }, photo: staticImg('/media/legacy/team/samveg-jain.jpg', 'संवेग जैन', 'Samveg Jain'), photoPosition: 'center top', order: 16 },
  { name: { hi: 'रोहन', en: 'Rohan' }, designation: { hi: 'गौसेवक', en: 'Gau Sevak' }, photo: staticImg('/media/legacy/team/rohan.jpg', 'रोहन', 'Rohan'), photoPosition: 'center top', order: 17 },
  { name: { hi: 'गीतांश जैन', en: 'Geetansh Jain' }, designation: { hi: 'गौसेवक', en: 'Gau Sevak' }, photo: staticImg('/media/legacy/team/geetansh-jain.jpg', 'गीतांश जैन', 'Geetansh Jain'), photoPosition: 'center top', order: 18 },
  { name: { hi: 'अमन जैन', en: 'Aman Jain' }, designation: { hi: 'गौसेवक', en: 'Gau Sevak' }, photo: staticImg('/media/legacy/team/aman-jain.jpg', 'अमन जैन', 'Aman Jain'), photoPosition: 'center top', order: 19 },
  { name: { hi: 'अंशुल जैन', en: 'Anshul Jain' }, designation: { hi: 'गौसेवक', en: 'Gau Sevak' }, photo: staticImg('/media/legacy/team/anshul-gausevak-jain.jpg', 'अंशुल जैन', 'Anshul Jain'), photoPosition: 'center top', order: 20 },
  { name: { hi: 'जैनम जैन', en: 'Jainam Jain' }, designation: { hi: 'गौसेवक', en: 'Gau Sevak' }, photo: staticImg('/media/legacy/team/jainam-jain.jpg', 'जैनम जैन', 'Jainam Jain'), photoPosition: 'center top', order: 21 },
];

export interface SeedGalleryItem {
  url: string;
  title: LocalizedString;
  description: LocalizedString;
  category: GalleryCategory;
  featured: boolean;
  order: number;
}

/** Authentic local Gaushala photos from legacy uploads/ for initial staging/dev gallery */
export const DEFAULT_GALLERY_ITEMS: SeedGalleryItem[] = [
  {
    url: '/media/legacy/gaushala/shelter-wide.jpg',
    title: { hi: 'संत सुधासागर गौशाला प्रांगण', en: 'Sant Sudhasagar Gaushala Sanctuary Yard' },
    description: { hi: 'निराश्रित गौवंश के लिए खुला एवं स्वच्छ प्रांगण', en: 'Open, clean yard for sheltered cattle in Sironj' },
    category: 'shelter',
    featured: true,
    order: 1,
  },
  {
    url: '/media/legacy/gaushala/shelter-shed.jpg',
    title: { hi: 'स्वच्छ गौ आश्रय गृह', en: 'Clean Cattle Shed' },
    description: { hi: 'धूप व वर्षा से सुरक्षा हेतु व्यवस्थित शेड', en: 'Protected shaded shelter for rescued cows' },
    category: 'shelter',
    featured: true,
    order: 2,
  },
  {
    url: '/media/legacy/gaushala/cow-feeding.jpg',
    title: { hi: 'दैनिक पौष्टिक चारा सेवा', en: 'Daily Nutritious Feeding' },
    description: { hi: 'प्रतिदिन गौवंश को ताज़ा व पौष्टिक आहार', en: 'Fresh daily fodder provided to all sheltered cattle' },
    category: 'feeding',
    featured: true,
    order: 3,
  },
  {
    url: '/media/legacy/gaushala/vet-care.jpg',
    title: { hi: 'पशु चिकित्सा उपचार', en: 'Veterinary Care & Treatment' },
    description: { hi: 'घायल व बीमार गौवंश का प्राथमिक व चिकित्सकीय उपचार', en: 'On-ground medical care for injured cattle' },
    category: 'care',
    featured: true,
    order: 4,
  },
  {
    url: '/media/legacy/gaushala/laddoo-campaign.jpg',
    title: { hi: 'औषधीय लड्डू वितरण अभियान', en: 'Medicinal Laddoo Distribution Drive' },
    description: { hi: 'शीतकाल में निराश्रित पशुओं हेतु साप्ताहिक औषधीय लड्डू सेवा', en: 'Weekly winter herbal laddoo campaign for stray cattle' },
    category: 'campaigns',
    featured: true,
    order: 5,
  },
  {
    url: '/media/legacy/gaushala/radium-belt-seva.jpg',
    title: { hi: 'रात्रि सुरक्षा रेडियम बेल्ट अभियान', en: 'Reflective Radium Belt Safety Drive' },
    description: { hi: 'रात्रि में सड़क दुर्घटना से बचाव हेतु निराश्रित पशुओं को रेडियम बेल्ट', en: 'Fitting reflective belts at night to protect cattle from road accidents' },
    category: 'campaigns',
    featured: true,
    order: 6,
  },
  {
    url: '/media/legacy/gaushala/mother-calf.jpg',
    title: { hi: 'गौमाता और बछड़ा', en: 'Mother Cow & Calf' },
    description: { hi: 'गौशाला के शांत परिवेश में सुरक्षित गौमाता व बछड़ा', en: 'Safe and peaceful care for mother cows and calves' },
    category: 'shelter',
    featured: true,
    order: 7,
  },
  {
    url: '/media/legacy/gaushala/sanctuary-gate.jpg',
    title: { hi: 'संत सुधासागर गौशाला प्रवेश द्वार', en: 'Gaushala Entrance Gate' },
    description: { hi: 'सिरोंज स्थित गौशाला परिसर का मुख्य प्रवेश द्वार', en: 'Main entrance of the Sironj Gaushala campus' },
    category: 'shelter',
    featured: true,
    order: 8,
  },
  {
    url: '/media/legacy/gaushala/calf-mosquito-care.jpg',
    title: { hi: 'नवजात बछड़ों की सुरक्षा व्यवस्था', en: 'Protective Care for Young Calves' },
    description: { hi: 'मच्छरों व कीटों से सुरक्षा हेतु मच्छरदानी में बछड़ों की देखभाल', en: 'Mosquito-net protection for vulnerable calves' },
    category: 'care',
    featured: false,
    order: 9,
  },
  {
    url: '/media/legacy/gaushala/laddoo-making.jpg',
    title: { hi: 'औषधीय लड्डू निर्माण सेवा', en: 'Preparing Medicinal Laddoos' },
    description: { hi: 'स्वयंसेवकों द्वारा गौवंश हेतु औषधीय लड्डू तैयार करते हुए', en: 'Volunteers preparing nutritious herbal laddoos' },
    category: 'feeding',
    featured: false,
    order: 10,
  },
  {
    url: '/media/legacy/gaushala/rescue-vehicle.jpg',
    title: { hi: 'आपातकालीन पशु बचाव कार्य', en: 'Emergency Rescue Assistance' },
    description: { hi: 'घायल पशुओं को चिकित्सालय तक पहुँचाने का बचाव कार्य', en: 'Rescuing injured cattle for urgent medical care' },
    category: 'care',
    featured: false,
    order: 11,
  },
  {
    url: '/media/legacy/about-team-1.jpg',
    title: { hi: 'एम्बुलेंस व गौसेवक दल', en: 'Rescue Ambulance & Volunteer Team' },
    description: { hi: 'पशु चिकित्सा एम्बुलेंस के साथ सिरोंज के समर्पित गौसेवक', en: 'Sironj volunteers alongside the rescue ambulance' },
    category: 'team',
    featured: false,
    order: 12,
  },
  {
    url: '/media/legacy/gaushala/hand-feeding.jpg',
    title: { hi: 'प्रेमपूर्वक हस्त-आहार सेवा', en: 'Hand-Feeding Rescued Cattle' },
    description: { hi: 'स्वयंसेवकों द्वारा घायल गौवंश को स्नेहपूर्वक आहार देना', en: 'Volunteers lovingly hand-feeding recovering cattle' },
    category: 'feeding',
    featured: false,
    order: 13,
  },
  {
    url: '/media/legacy/gaushala/herd-grazing.jpg',
    title: { hi: 'खुले परिसर में गौवंश', en: 'Herd in Open Grounds' },
    description: { hi: 'प्राकृतिक वातावरण में विचरण करता गौवंश', en: 'Cattle resting in natural open grounds' },
    category: 'shelter',
    featured: false,
    order: 14,
  },
  {
    url: '/media/legacy/gaushala/night-rescue-1.jpg',
    title: { hi: 'रात्रिकालीन जीवदया अभियान', en: 'Night-Time Safety Drive' },
    description: { hi: 'रात्रि में सड़कों पर निराश्रित गौवंश की सुरक्षा जांच', en: 'Volunteers safeguarding cattle on roads at night' },
    category: 'campaigns',
    featured: false,
    order: 15,
  },
  {
    url: '/media/legacy/gaushala/community-seva.jpg',
    title: { hi: 'समाज की सहभागिता', en: 'Community Gau Seva' },
    description: { hi: 'गौशाला में स्थानीय नागरिकों व परिवारों द्वारा गौसेवा', en: 'Local families visiting and serving at the Gaushala' },
    category: 'events',
    featured: false,
    order: 16,
  },
  {
    url: '/media/legacy/gaushala/shelter-grazing-2.jpg',
    title: { hi: 'खुले प्रांगण में गौवंश', en: 'Rescued Cows Grazing Together' },
    description: { hi: 'सुरक्षित परिसर में स्वच्छंद विचरण करता गौवंश', en: 'Sheltered cattle grazing peacefully inside the sanctuary' },
    category: 'shelter',
    featured: false,
    order: 17,
  },
  {
    url: '/media/legacy/gaushala/water-trough-care.jpg',
    title: { hi: 'स्वच्छ जल एवं आहार क्षेत्र', en: 'Clean Feeding & Water Area' },
    description: { hi: 'गायों के लिए स्वच्छ पेयजल व विश्राम स्थल', en: 'Clean drinking water and rest zone for cattle' },
    category: 'feeding',
    featured: false,
    order: 18,
  },
  {
    url: '/media/legacy/gaushala/calves-resting.jpg',
    title: { hi: 'शांत आश्रय में विश्राम करते बछड़े', en: 'Young Calves Resting Safely' },
    description: { hi: 'संरक्षित परिसर में विश्राम करते नवजात बछड़े', en: 'Rescued young calves resting peacefully in shelter' },
    category: 'shelter',
    featured: false,
    order: 19,
  },
  {
    url: '/media/legacy/gaushala/shed-rows.jpg',
    title: { hi: 'व्यवस्थित गौशाला शेड', en: 'Covered Shelter Rows' },
    description: { hi: 'धूप और वर्षा से संरक्षण हेतु स्वच्छ आश्रय कतारें', en: 'Well-maintained shaded shelter bays for rescued cows' },
    category: 'shelter',
    featured: false,
    order: 20,
  },
  {
    url: '/media/legacy/gaushala/calf-portrait.jpg',
    title: { hi: 'गौशाला का संरक्षित बछड़ा', en: 'Rescued Calf Portrait' },
    description: { hi: 'प्रेम और देखभाल में पलता बछड़ा', en: 'A young calf thriving under gentle shelter care' },
    category: 'shelter',
    featured: false,
    order: 21,
  },
  {
    url: '/media/legacy/gaushala/cow-horns-portrait.jpg',
    title: { hi: 'देसी गौवंश संरक्षण', en: 'Indigenous Cattle Conservation' },
    description: { hi: 'संत सुधासागर गौशाला में संरक्षित देसी गौवंश', en: 'Indigenous cattle protected at Sant Sudhasagar Gaushala' },
    category: 'shelter',
    featured: false,
    order: 22,
  },
  {
    url: '/media/legacy/gaushala/open-yard-feeding.jpg',
    title: { hi: 'स्वयंसेवकों द्वारा प्रातःकालीन सेवा', en: 'Morning Care in the Open Yard' },
    description: { hi: 'प्रातःकाल गौवंश की देखरेख करते स्वयंसेवक', en: 'Volunteers tending the herd during morning care' },
    category: 'feeding',
    featured: false,
    order: 23,
  },
  {
    url: '/media/legacy/gaushala/night-belt-drive-2.jpg',
    title: { hi: 'रात्रि रेडियम बेल्ट सुरक्षा सेवा', en: 'Dusk Reflective Belt Drive' },
    description: { hi: 'सड़क दुर्घटना से बचाव हेतु निराश्रित गायों को रेडियम बेल्ट', en: 'Volunteers fitting reflective safety belts at dusk' },
    category: 'campaigns',
    featured: false,
    order: 24,
  },
  {
    url: '/media/legacy/gaushala/night-aid-treatment.jpg',
    title: { hi: 'आपातकालीन रात्रिकालीन प्राथमिक चिकित्सा', en: 'Evening On-Site Medical Aid' },
    description: { hi: 'घायल पशु को स्थल पर ही प्राथमिक उपचार प्रदान करते गौसेवक', en: 'Providing immediate evening first aid to an injured cow' },
    category: 'care',
    featured: false,
    order: 25,
  },
  {
    url: '/media/legacy/about-team-2.jpg',
    title: { hi: 'सिरोंज गौसेवक परिवार', en: 'Sironj Volunteer Team' },
    description: { hi: 'निष्काम भाव से सेवा में समर्पित गौसेवक साथी', en: 'Dedicated community volunteers supporting daily operations' },
    category: 'team',
    featured: false,
    order: 26,
  },
  {
    url: '/media/legacy/gaushala/open-pasture.jpg',
    title: { hi: 'प्राकृतिक परिवेश में विश्राम', en: 'Open Natural Grounds' },
    description: { hi: 'प्राकृतिक वातावरण में आराम करता गौवंश', en: 'Cattle resting peacefully outdoors in natural grounds' },
    category: 'shelter',
    featured: false,
    order: 27,
  },
  {
    url: '/media/legacy/gaushala/winter-seva-visit.jpg',
    title: { hi: 'शीतकालीन गौसेवा भेंट', en: 'Winter Care & Feeding Visit' },
    description: { hi: 'सर्दियों के मौसम में गौसेवकों द्वारा विशेष देखरेख', en: 'Special winter nutrition and care visit by volunteers' },
    category: 'feeding',
    featured: false,
    order: 28,
  },
];

/**
 * Initial bilingual stories derived strictly from verified facts in legacy views/pages/about.ejs
 * (used only when `posts` collection is empty on fresh staging/dev setup).
 */
export const DEFAULT_POSTS = [
  {
    title: {
      hi: 'लघु पशु चिकित्सालय एवं आपातकालीन गौसेवा का शुभारम्भ',
      en: 'Inauguration of Our Small Veterinary Dispensary in Sironj',
    },
    slug: 'laghu-pashu-chikitsalaya-sironj',
    excerpt: {
      hi: 'सिरोंज व आसपास के ग्रामीण क्षेत्रों से घायल एवं दुर्घटनाग्रस्त पशुओं के त्वरित उपचार हेतु गौशाला परिसर में लघु पशु चिकित्सालय प्रारम्भ किया गया है।',
      en: 'A dedicated small veterinary dispensary has been started at Sant Sudhasagar Gaushala to treat injured and accident-victim cattle from Sironj and surrounding villages.',
    },
    content: {
      hi: `<p>संत सुधासागर गौशाला, सिरोंज द्वारा घायल एवं दुर्घटनाग्रस्त निराश्रित पशुओं के त्वरित उपचार हेतु एक <strong>लघु पशु चिकित्सालय</strong> का शुभारम्भ किया गया है।</p><p>आसपास के ग्रामीण अंचलों तथा नगर क्षेत्र से प्रतिदिन घायल गौवंश को यहाँ उपचार हेतु लाया जाता है। गौशाला की समर्पित गौसेवक टीम प्राथमिक चिकित्सा, नियमित देखरेख तथा पुनर्वास हेतु सदैव तत्पर रहती है।</p><p>वर्तमान में गौशाला में लगभग 230 निराश्रित एवं उपचारित गौवंश सुरक्षित आश्रय में निवास कर रहे हैं।</p>`,
      en: `<p>Sant Sudhasagar Gaushala in Sironj has inaugurated a dedicated <strong>Small Veterinary Dispensary</strong> to provide prompt medical attention to injured and road-accident victim animals.</p><p>Every day, injured cattle from Sironj town and surrounding rural areas are brought here for first aid, treatment, and recovery. Our volunteer team stays ready to assist with rescue and rehabilitation.</p><p>The sanctuary currently shelters approximately 230 cattle who were rescued and nursed back to health.</p>`,
    },
    coverImage: staticImg(
      '/media/legacy/gaushala/vet-care.jpg',
      'लघु पशु चिकित्सालय में उपचार',
      'Veterinary care at Sant Sudhasagar Gaushala',
    ),
    status: 'published' as const,
    seo: {
      title: {
        hi: 'लघु पशु चिकित्सालय — संत सुधासागर गौशाला सिरोंज',
        en: 'Small Veterinary Dispensary — Sant Sudhasagar Gaushala Sironj',
      },
      description: {
        hi: 'सिरोंज में घायल एवं निराश्रित गौवंश के उपचार हेतु संत सुधासागर गौशाला का लघु पशु चिकित्सालय।',
        en: 'Prompt veterinary care for injured cattle in Sironj, Vidisha, Madhya Pradesh.',
      },
    },
  },
  {
    title: {
      hi: 'शीतकालीन औषधीय लड्डू एवं रात्रि सुरक्षा रेडियम बेल्ट अभियान',
      en: 'Winter Medicinal Laddoo & Night Reflective Belt Safety Drives',
    },
    slug: 'aushadhiya-laddoo-radium-belt-abhiyan',
    excerpt: {
      hi: 'सतत 8 वर्षों से ठंड के मौसम में साप्ताहिक औषधीय लड्डू वितरण तथा रात्रि दुर्घटना से बचाव हेतु निराश्रित पशुओं को रेडियम बेल्ट पहनाने की सेवा।',
      en: 'For 8 consecutive winters, volunteers have distributed herbal medicinal laddoos weekly and fitted reflective radium belts to safeguard stray cattle at night.',
    },
    content: {
      hi: `<p>संत सुधासागर गौशाला (जिनोदय जीवदया केंद्र) द्वारा सतत <strong>8 वर्षों से</strong> शीतऋतु में प्रत्येक सप्ताह निराश्रित पशुओं को <strong>औषधि युक्त पौष्टिक लड्डू</strong> खिलाने का सेवा कार्य निरंतर चलाया जा रहा है।</p><p>इसके साथ ही रात्रि के समय मुख्य मार्गों पर होने वाली सड़क दुर्घटनाओं को रोकने हेतु संस्था के स्वयंसेवक समय-समय पर निराश्रित गौवंश को <strong>रेडियम बेल्ट</strong> पहनाने का कार्य करते हैं, जिससे वाहन चालकों को दूर से ही पशु दिखाई दे सकें।</p><p>आप भी इस सेवा अभियान में स्वयंसेवक या सहयोगी के रूप में जुड़ सकते हैं।</p>`,
      en: `<p>For <strong>8 consecutive years</strong>, Sant Sudhasagar Gaushala (Jinoday Jeev Daya Kendra) has organized weekly winter drives to prepare and feed <strong>herbal medicinal laddoos</strong> to free-roaming cattle, helping protect their health during cold months.</p><p>Alongside nutrition, our volunteers regularly conduct evening and night drives to fit <strong>reflective radium belts</strong> on stray cattle so approaching motorists can spot them from a safe distance and avoid tragic road accidents.</p><p>Community members are welcome to volunteer or contribute to these ongoing drives.</p>`,
    },
    coverImage: staticImg(
      '/media/legacy/gaushala/laddoo-campaign.jpg',
      'औषधीय लड्डू वितरण अभियान',
      'Winter medicinal laddoo campaign',
    ),
    status: 'published' as const,
    seo: {
      title: {
        hi: 'औषधीय लड्डू एवं रेडियम बेल्ट अभियान — संत सुधासागर गौशाला',
        en: 'Winter Medicinal Laddoo & Radium Belt Drives — Sant Sudhasagar Gaushala',
      },
      description: {
        hi: 'सिरोंज में निराश्रित पशुओं हेतु साप्ताहिक औषधीय लड्डू वितरण और रात्रि सुरक्षा रेडियम बेल्ट अभियान।',
        en: 'Weekly winter herbal laddoos and reflective safety belts for stray cattle in Sironj.',
      },
    },
  },
  {
    title: {
      hi: 'लंपी वायरस टीकाकरण अभियान एवं पर्यावरण संरक्षण हेतु वृक्षारोपण',
      en: 'District-Wide Lumpy Skin Vaccination & Tree Plantation Effort',
    },
    slug: 'lumpy-virus-vaccination-tree-plantation',
    excerpt: {
      hi: 'लंपी वायरस के संकट काल में जिले भर में हज़ारों गौवंश का टीकाकरण तथा विगत तीन वर्षों में लगभग 1000 वृक्षों के रोपण का सेवा कार्य।',
      en: 'Vaccinating thousands of cattle across Vidisha district during the Lumpy Skin Disease outbreak alongside planting ~1,000 trees over three years.',
    },
    content: {
      hi: `<p>लंपी वायरस के कठिन दौर में जब निराश्रित एवं पालतू गौवंश पर गंभीर संकट आया था, तब संत सुधासागर गौशाला (जिनोदय जीवदया केंद्र) की टीम ने पूरे जिले भर में <strong>लगभग 5,000 गौवंश को स्वयं</strong> तथा <strong>लगभग 15,000 गौवंश को अन्य सहयोगियों के माध्यम से</strong> वैक्सीन लगाने का कार्य किया।</p><p>गौ-संरक्षण के साथ-साथ प्रकृति संरक्षण को भी संस्था अपनी ज़िम्मेदारी मानती है। विगत <strong>3 वर्षों में संस्था ने लगभग 1,000 पेड़</strong> लगाकर पर्यावरण को हरा-भरा रखने में योगदान दिया है।</p><p>सिरोंज समाज के निरंतर सहयोग और स्वयंसेवकों के समर्पण से यह जीवदया सेवा निरंतर आगे बढ़ रही है।</p>`,
      en: `<p>During the critical Lumpy Skin Disease outbreak, volunteers of Sant Sudhasagar Gaushala (Jinoday Jeev Daya Kendra) stepped forward across Vidisha district — directly vaccinating approximately <strong>5,000 cattle</strong> and facilitating vaccination for roughly <strong>15,000 more</strong> through partner volunteers.</p><p>Alongside animal welfare, the organization is deeply committed to environmental stewardship. Over the past <strong>3 years, volunteers have planted approximately 1,000 trees</strong> to nurture local greenery and shade.</p><p>These sustained efforts are made possible by the generosity and active participation of the Sironj community.</p>`,
    },
    coverImage: staticImg(
      '/media/legacy/about-team-1.jpg',
      'पशु चिकित्सा एम्बुलेंस एवं गौसेवक दल',
      'Gaushala volunteers with the rescue ambulance',
    ),
    status: 'published' as const,
    seo: {
      title: {
        hi: 'लंपी वायरस टीकाकरण एवं वृक्षारोपण — संत सुधासागर गौशाला',
        en: 'Lumpy Skin Vaccination & Tree Plantation — Sant Sudhasagar Gaushala',
      },
      description: {
        hi: 'सिरोंज व विदिशा जिले में लंपी वायरस टीकाकरण अभियान और पर्यावरण हेतु 1000 वृक्षारोपण।',
        en: 'District-wide cattle vaccination during Lumpy Skin Disease and 1,000 trees planted by Sant Sudhasagar Gaushala.',
      },
    },
  },
];
