import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANG, LANGS, type Lang } from '@jeevdaya/shared';
import { hi } from './locales/hi';
import { en } from './locales/en';

const STORAGE_KEY = 'jeevdaya.lang';

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && (LANGS as readonly string[]).includes(saved)) {
      return saved as Lang;
    }
  } catch {
    // ignore storage access issues
  }
  return DEFAULT_LANG;
}

const initialLang = getInitialLang();

void i18n.use(initReactI18next).init({
  resources: {
    hi: { translation: hi },
    en: { translation: en },
  },
  lng: initialLang,
  fallbackLng: 'hi',
  interpolation: { escapeValue: false },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLang;
}

export function setAppLanguage(lang: Lang) {
  void i18n.changeLanguage(lang);
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
}

export function useCurrentLang(): Lang {
  return i18n.language === 'en' ? 'en' : 'hi';
}

export default i18n;
