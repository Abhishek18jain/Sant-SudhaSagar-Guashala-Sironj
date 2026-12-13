import { pickLang, type Lang, type LocalizedString } from '@jeevdaya/shared';

export function tLoc(value: Partial<LocalizedString> | null | undefined, lang: Lang): string {
  return pickLang(value, lang);
}

export function formatDate(iso: string | null | undefined, lang: Lang): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function translateValidation(
  code: string | undefined,
  t: (key: string) => string,
): string | undefined {
  if (!code) return undefined;
  const key = `validation.${code}`;
  const translated = t(key);
  return translated === key ? code : translated;
}
