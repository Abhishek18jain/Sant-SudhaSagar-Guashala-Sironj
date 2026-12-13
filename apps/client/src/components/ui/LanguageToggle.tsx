import { useTranslation } from 'react-i18next';
import { setAppLanguage } from '../../i18n';
import type { Lang } from '@jeevdaya/shared';
import { clsx } from 'clsx';

export function LanguageToggle({ className }: { className?: string }) {
  const { i18n } = useTranslation();
  const active: Lang = i18n.language === 'en' ? 'en' : 'hi';

  return (
    <div
      role="group"
      aria-label="Language"
      className={clsx(
        'inline-flex items-center rounded-md border border-sand bg-cream/80 p-0.5 text-xs font-semibold',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setAppLanguage('hi')}
        aria-pressed={active === 'hi'}
        className={clsx(
          'rounded px-2.5 py-1 transition-colors cursor-pointer',
          active === 'hi' ? 'bg-earth text-ivory' : 'text-earth-muted hover:text-earth',
        )}
      >
        हिन्दी
      </button>
      <button
        type="button"
        onClick={() => setAppLanguage('en')}
        aria-pressed={active === 'en'}
        className={clsx(
          'rounded px-2.5 py-1 transition-colors cursor-pointer',
          active === 'en' ? 'bg-earth text-ivory' : 'text-earth-muted hover:text-earth',
        )}
      >
        EN
      </button>
    </div>
  );
}
