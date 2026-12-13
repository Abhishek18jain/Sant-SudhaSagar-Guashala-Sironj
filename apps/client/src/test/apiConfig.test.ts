import { describe, expect, it } from 'vitest';
import { buildApiUrl, normalizeApiBaseUrl } from '../config/api';

describe('Centralized Frontend API Configuration', () => {
  it('normalizes trailing slashes, whitespace, and redundant /api suffixes', () => {
    expect(normalizeApiBaseUrl('https://sant-sudhasagar-guashala-sironj.onrender.com/')).toBe(
      'https://sant-sudhasagar-guashala-sironj.onrender.com',
    );
    expect(normalizeApiBaseUrl('  https://sant-sudhasagar-guashala-sironj.onrender.com/api/  ')).toBe(
      'https://sant-sudhasagar-guashala-sironj.onrender.com',
    );
    expect(normalizeApiBaseUrl('http://localhost:4000///')).toBe('http://localhost:4000');
    expect(normalizeApiBaseUrl('')).toBe('');
    expect(normalizeApiBaseUrl(undefined)).toBe('');
  });

  it('builds clean request URLs for both cross-origin and same-origin deployments', () => {
    const prodBase = 'https://sant-sudhasagar-guashala-sironj.onrender.com';
    expect(buildApiUrl('/api/health', prodBase)).toBe(`${prodBase}/api/health`);
    expect(buildApiUrl('api/settings/bootstrap', prodBase)).toBe(`${prodBase}/api/settings/bootstrap`);
    expect(buildApiUrl('/media/uploads/gallery/photo.webp', prodBase)).toBe(
      `${prodBase}/media/uploads/gallery/photo.webp`,
    );
    expect(buildApiUrl('/api/health', '')).toBe('/api/health');
  });
});
