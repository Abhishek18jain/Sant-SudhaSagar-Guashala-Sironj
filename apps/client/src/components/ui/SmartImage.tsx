import { useCallback, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { clsx } from 'clsx';
import { optimizeImageUrl } from '../../utils/media';

interface SmartImageProps {
  src?: string | null;
  alt: string;
  width?: number;
  className?: string;
  imgClassName?: string;
  fit?: 'cover' | 'contain';
  objectPosition?: string;
  priority?: boolean;
  sizes?: string;
  fallbackLabel?: string;
}

/**
 * Institutional image renderer with:
 * - Cloudinary responsive optimization (f_auto, q_auto, w_...)
 * - Smooth shimmer placeholder while downloading (skipped instantly if cached)
 * - Explicit eager/high-priority vs lazy loading
 * - Focal-point control (object-position) & cover/contain fit
 * - Visible, honest fallback when an image genuinely fails to load
 */
export function SmartImage({
  src,
  alt,
  width = 1200,
  className,
  imgClassName,
  fit = 'cover',
  objectPosition = 'center center',
  priority = false,
  sizes,
  fallbackLabel,
}: SmartImageProps) {
  const resolved = optimizeImageUrl(src, width);
  const [state, setState] = useState<{ url: string; loaded: boolean; failed: boolean }>({
    url: resolved,
    loaded: false,
    failed: false,
  });

  // Reset state synchronously during render when src changes (React 19 safe pattern)
  const isCurrent = state.url === resolved;
  const loaded = isCurrent ? state.loaded : false;
  const failed = isCurrent ? state.failed : false;

  const imgRef = useCallback(
    (node: HTMLImageElement | null) => {
      if (node && node.complete && node.naturalWidth > 0) {
        setState({ url: resolved, loaded: true, failed: false });
      }
    },
    [resolved],
  );

  if (!resolved || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel || 'Image unavailable'}
        className={clsx(
          'flex flex-col items-center justify-center gap-2 bg-cream text-earth-muted/70 px-4 text-center',
          className,
        )}
      >
        <ImageOff className="h-6 w-6 shrink-0" strokeWidth={1.5} />
        {fallbackLabel && <span className="text-xs font-medium line-clamp-2">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <div className={clsx('relative overflow-hidden', !loaded && 'bg-cream', className)}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-r from-cream via-sand/55 to-cream"
        />
      )}
      <img
        ref={imgRef}
        src={resolved}
        alt={alt}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        style={{ objectPosition }}
        onLoad={() => setState({ url: resolved, loaded: true, failed: false })}
        onError={() => setState({ url: resolved, loaded: false, failed: true })}
        className={clsx(
          'h-full w-full transition-opacity duration-300',
          fit === 'contain' ? 'object-contain' : 'object-cover',
          loaded ? 'opacity-100' : 'opacity-0',
          imgClassName,
        )}
      />
    </div>
  );
}
