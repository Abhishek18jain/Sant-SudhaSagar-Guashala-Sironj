/**
 * Generate a URL-safe slug that supports both English and Devanagari Unicode characters.
 */
export function slugify(input: string, fallbackPrefix = 'post'): string {
  const base = input
    .normalize('NFKC')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\p{M}\s-]+/gu, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);

  if (base.length >= 2) return base;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}
