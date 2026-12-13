const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

/**
 * Optimizes Cloudinary image URLs with f_auto, q_auto, and responsive width clamping
 * without altering the underlying stored URL in MongoDB.
 */
export function optimizeImageUrl(url: string | undefined | null, width = 1200): string {
  if (!url) return '';
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
    // Avoid double-injecting transformations
    if (/\/image\/upload\/[^/]*f_auto/.test(url)) return url;
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  if (url.startsWith('/media/uploads/') && API_BASE) {
    return `${API_BASE}${url}`;
  }
  return url;
}
