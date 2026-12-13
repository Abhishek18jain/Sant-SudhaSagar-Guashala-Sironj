import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { ErrorState, Skeleton } from '../../components/ui/Primitives';

export function PrivacyPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const query = useQuery({ queryKey: ['content', 'privacy'], queryFn: () => api.getContent('privacy') });

  if (query.isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-16">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const title = tLoc(query.data.title, lang) || t('nav.privacy');
  const paragraphs = tLoc(query.data.body, lang)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageMeta title={`${title} — ${t('brand.name')}`} />
      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl text-earth-deep sm:text-4xl">{title}</h1>
          <div className="mt-8 space-y-5 rounded-lg border border-sand bg-white p-6 text-base leading-[1.85] text-earth sm:p-10 shadow-soft">
            {paragraphs.map((p, idx) => (
              <p key={idx} className="whitespace-pre-line">{p}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
