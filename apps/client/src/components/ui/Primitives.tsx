import { clsx } from 'clsx';
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'saffron' | 'sage' | 'danger';
  className?: string;
}) {
  const tones = {
    neutral: 'bg-cream text-earth border-sand',
    saffron: 'bg-saffron-soft text-saffron-dark border-saffron/30',
    sage: 'bg-sage-soft text-sage-dark border-sage/30',
    danger: 'bg-terracotta/10 text-terracotta border-terracotta/30',
  };
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx('animate-pulse rounded-md bg-sand/70', className)} />;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-sand bg-white/70 px-6 py-14 text-center">
      <Inbox className="h-9 w-9 text-earth-muted/60" strokeWidth={1.5} />
      <h3 className="mt-3 font-display text-lg text-earth-deep">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-earth-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-terracotta/25 bg-white px-6 py-12 text-center">
      <AlertTriangle className="h-8 w-8 text-terracotta" strokeWidth={1.6} />
      <h3 className="mt-3 font-display text-lg text-earth-deep">{t('common.errorTitle')}</h3>
      <p className="mt-1 max-w-md text-sm text-earth-muted">{t('common.errorBody')}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  action?: React.ReactNode;
}) {
  return (
    <div
      className={clsx(
        'flex flex-col gap-3',
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
      )}
    >
      <div className={clsx(align === 'center' ? 'max-w-2xl' : 'max-w-2xl')}>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">{eyebrow}</p>
        )}
        <h2 className="mt-1.5 font-display text-3xl leading-tight text-earth-deep sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-2.5 text-base leading-relaxed text-earth-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  isLoading = false,
}: {
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1 || isLoading}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
        {t('common.previous')}
      </Button>
      <span className="inline-flex items-center gap-2 text-sm font-medium text-earth-muted">
        {isLoading && (
          <span
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-saffron border-t-transparent"
          />
        )}
        {t('common.pageOf', { page, total: totalPages })}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages || isLoading}
        onClick={() => onPageChange(page + 1)}
      >
        {t('common.next')}
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}
