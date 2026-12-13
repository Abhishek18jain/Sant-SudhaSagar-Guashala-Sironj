import { useState } from 'react';
import type { LocalizedString } from '@jeevdaya/shared';
import { clsx } from 'clsx';

interface BilingualInputProps {
  label: string;
  value: LocalizedString;
  onChange: (next: LocalizedString) => void;
  multiline?: boolean;
  rows?: number;
  placeholderHi?: string;
  placeholderEn?: string;
  error?: string;
}

/**
 * Clean bilingual CMS field with हिन्दी / English switcher tabs so admin editors stay compact and structured.
 */
export function BilingualField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 4,
  placeholderHi = 'हिन्दी में लिखें...',
  placeholderEn = 'Write in English...',
  error,
}: BilingualInputProps) {
  const [tab, setTab] = useState<'hi' | 'en'>('hi');

  const current = value?.[tab] ?? '';
  const update = (text: string) => onChange({ hi: value?.hi ?? '', en: value?.en ?? '', [tab]: text });

  const inputClasses = clsx(
    'w-full rounded-b-md rounded-tr-md border border-sand bg-white px-3.5 py-2.5 text-[0.95rem] text-earth placeholder:text-earth-muted/60 focus:border-saffron focus:outline-none',
    error && 'border-terracotta',
  );

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-earth">{label}</span>
        <div className="inline-flex rounded-t-md border border-b-0 border-sand bg-cream text-xs">
          <button
            type="button"
            onClick={() => setTab('hi')}
            className={clsx(
              'px-2.5 py-1 font-medium cursor-pointer',
              tab === 'hi' ? 'bg-white text-earth-deep' : 'text-earth-muted hover:text-earth',
            )}
          >
            हिन्दी {value?.hi ? '•' : ''}
          </button>
          <button
            type="button"
            onClick={() => setTab('en')}
            className={clsx(
              'px-2.5 py-1 font-medium cursor-pointer border-l border-sand',
              tab === 'en' ? 'bg-white text-earth-deep' : 'text-earth-muted hover:text-earth',
            )}
          >
            English {value?.en ? '•' : ''}
          </button>
        </div>
      </div>

      {multiline ? (
        <textarea
          rows={rows}
          value={current}
          onChange={(e) => update(e.target.value)}
          placeholder={tab === 'hi' ? placeholderHi : placeholderEn}
          className={clsx(inputClasses, 'resize-y')}
        />
      ) : (
        <input
          type="text"
          value={current}
          onChange={(e) => update(e.target.value)}
          placeholder={tab === 'hi' ? placeholderHi : placeholderEn}
          className={inputClasses}
        />
      )}
      {error && <p className="text-xs text-terracotta">{error}</p>}
    </div>
  );
}
