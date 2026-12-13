import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <>
      <PageMeta title={`404 — ${t('brand.name')}`} />
      <section className="flex min-h-[60vh] items-center justify-center bg-ivory px-4 py-20 text-center">
        <div className="max-w-md">
          <p className="font-display text-6xl text-saffron">{t('notFound.code')}</p>
          <h1 className="mt-3 font-display text-3xl text-earth-deep">{t('notFound.title')}</h1>
          <p className="mt-3 text-base leading-relaxed text-earth-muted">{t('notFound.body')}</p>
          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 rounded-md bg-earth px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-earth-deep"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('notFound.goHome')}
          </Link>
        </div>
      </section>
    </>
  );
}
