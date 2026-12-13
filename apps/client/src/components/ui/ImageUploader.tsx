import { useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import type { MediaAsset } from '@jeevdaya/shared';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { Button } from './Button';
import { SmartImage } from './SmartImage';

interface ImageUploaderProps {
  label?: string;
  value: MediaAsset | null;
  onChange: (asset: MediaAsset | null) => void;
  folder: 'blogs' | 'gallery' | 'team' | 'content';
  objectPosition?: string;
  aspectClass?: string;
  fit?: 'cover' | 'contain';
}

export function ImageUploader({
  label,
  value,
  onChange,
  folder,
  objectPosition = 'center center',
  aspectClass = 'aspect-[16/10]',
  fit = 'cover',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file || uploading) return;
    setUploading(true);
    setProgress(5);
    try {
      const uploaded = await api.uploadMedia(file, folder, (pct) => setProgress(pct));
      onChange(uploaded);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {label && <span className="block text-sm font-medium text-earth">{label}</span>}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        disabled={uploading}
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {value?.url ? (
        <div className="overflow-hidden rounded-md border border-admin-border bg-cream/40">
          <div className={`relative w-full overflow-hidden bg-cream ${aspectClass}`}>
            <SmartImage
              src={value.url}
              alt={label || 'Uploaded preview'}
              width={800}
              fit={fit}
              objectPosition={objectPosition}
              className="h-full w-full"
            />
          </div>

          {uploading && (
            <div className="h-1.5 w-full bg-cream" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-saffron transition-all duration-150" style={{ width: `${progress}%` }} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-admin-border bg-white px-3 py-2">
            <span className="truncate text-xs text-earth-muted max-w-[220px]">
              {uploading ? `Uploading... ${progress}%` : value.url}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={uploading}
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                {uploading ? `${progress}%` : 'Replace'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={uploading}
                onClick={() => onChange(null)}
                aria-label="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5 text-terracotta" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={clsx(
            'flex w-full flex-col items-center justify-center rounded-md border border-dashed px-4 py-8 text-center transition-colors cursor-pointer disabled:cursor-wait',
            dragging
              ? 'border-saffron bg-saffron-soft/45'
              : 'border-sand bg-admin-bg/50 hover:border-saffron hover:bg-saffron-soft/30',
          )}
        >
          <ImagePlus className="h-7 w-7 text-earth-muted" strokeWidth={1.6} />
          <span className="mt-2 text-sm font-semibold text-earth-deep">
            {uploading ? `Uploading image... ${progress}%` : 'Click or drop image to upload'}
          </span>
          <span className="mt-0.5 text-xs text-earth-muted">JPEG, PNG, WebP or AVIF · Max 10 MB</span>
          {uploading && (
            <div
              className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-sand"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full bg-saffron transition-all duration-150" style={{ width: `${progress}%` }} />
            </div>
          )}
        </button>
      )}
    </div>
  );
}
