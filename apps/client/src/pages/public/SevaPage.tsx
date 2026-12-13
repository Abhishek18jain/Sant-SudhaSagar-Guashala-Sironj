import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { HeartHandshake } from 'lucide-react';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { ErrorState } from '../../components/ui/Primitives';
import { SevaPageSkeleton } from '../../components/ui/Skeletons';
import { Reveal } from '../../components/public/Reveal';

export function SevaPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const query = useQuery({ queryKey: ['content', 'seva'], queryFn: () => api.getContent('seva') });

  if (query.isLoading) {
    return <SevaPageSkeleton />;
  }
  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <ErrorState onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const seva = query.data;

  return (
    <>
      <PageMeta
        title={`${t('nav.seva')} — ${t('brand.name')}`}
        description={tLoc(seva.hero.subtitle, lang)}
      />

      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">{t('seva.eyebrow')}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-earth-deep sm:text-5xl">
            {tLoc(seva.hero.title, lang)}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-earth-muted">{tLoc(seva.hero.subtitle, lang)}</p>
        </div>
      </section>

      <section className="bg-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-6xl divide-y divide-sand px-4 sm:px-6 lg:px-8">
          {seva.activities.map((act, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <Reveal
                key={idx}
                className="grid items-center gap-8 py-12 first:pt-0 last:pb-0 lg:grid-cols-12 lg:gap-12"
              >
                <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                  <div className="overflow-hidden rounded-md border border-sand bg-white p-2 shadow-soft">
                    <SmartImage
                      src={act.image?.url}
                      alt={tLoc(act.title, lang)}
                      width={1100}
                      priority={idx === 0}
                      className="aspect-[16/10] w-full rounded-[2px]"
                    />
                  </div>
                </div>
                <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''} space-y-3.5`}>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-saffron-dark">
                    <span className="h-px w-5 bg-saffron" aria-hidden="true" />
                    0{idx + 1}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">
                    {tLoc(act.title, lang)}
                  </h2>
                  <p className="text-base leading-[1.85] text-earth-muted">{tLoc(act.body, lang)}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Bottom Support Banner */}
        <div className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-md bg-earth px-7 py-10 text-ivory sm:flex-row sm:items-center sm:px-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl text-white sm:text-3xl">{t('seva.ctaTitle')}</h2>
              <p className="mt-2 text-sm text-ivory/80 sm:text-base">{t('seva.ctaBody')}</p>
            </div>
            <Link
              to="/donate"
              className="inline-flex shrink-0 items-center gap-2 rounded bg-saffron px-6 py-3 text-sm font-semibold text-white hover:bg-saffron-dark transition-colors"
            >
              <HeartHandshake className="h-4 w-4" />
              {t('common.donateNow')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
