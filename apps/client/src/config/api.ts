/**
 * Centralized API configuration for the Vite frontend.
 *
 * Reads `VITE_API_BASE_URL` (primary convention) with backwards-compatible fallback to
 * `VITE_API_URL`. When unset (e.g. same-origin deployment or Vite dev proxy), resolves
 * to `""` so requests use relative paths.
 */
export function normalizeApiBaseUrl(raw: string | undefined): string {
  if (!raw) return '';
  return raw
  
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');
}

export const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL,
);

/** Builds a request URL against the configured API base without duplicate slashes. */
export function buildApiUrl(path: string, baseUrl: string = API_BASE_URL): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;
}
