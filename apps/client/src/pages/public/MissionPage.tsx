import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { ErrorState, SectionHeader } from '../../components/ui/Primitives';
import { PageHeroSkeleton } from '../../components/ui/Skeletons';

export function MissionPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const query = useQuery({ queryKey: ['content', 'mission'], queryFn: () => api.getContent('mission') });

  if (query.isLoading) {
    return <PageHeroSkeleton />;
  }
  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <ErrorState onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const mission = query.data;

  return (
    <>
      <PageMeta
        title={`${t('nav.mission')} — ${t('brand.name')}`}
        description={tLoc(mission.hero.subtitle, lang)}
      />

      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-px w-7 bg-saffron" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
                {t('mission.eyebrow')}
              </p>
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-tight text-earth-deep sm:text-5xl">
              {tLoc(mission.hero.title, lang)}
            </h1>
            <p className="text-lg leading-relaxed text-earth-muted">{tLoc(mission.hero.subtitle, lang)}</p>
          </div>
          {mission.hero.image?.url && (
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-md border border-sand bg-white p-2 shadow-card">
                <SmartImage
                  src={mission.hero.image.url}
                  alt={tLoc(mission.hero.title, lang)}
                  width={1200}
                  priority
                  className="aspect-[16/10] w-full rounded-[2px]"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Purpose & Sacred Quote Centerpiece */}
      <section className="border-b border-sand bg-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl text-earth-deep sm:text-4xl">{tLoc(mission.intro.title, lang)}</h2>
          <p className="mt-4 text-lg leading-[1.85] text-earth-muted">{tLoc(mission.intro.body, lang)}</p>

          {tLoc(mission.whyGauSeva.quote.text, lang) && (
            <blockquote className="mx-auto mt-10 max-w-2xl border-y border-sand py-7">
              <p className="font-serif-accent text-3xl text-earth-deep sm:text-4xl">
                {tLoc(mission.whyGauSeva.quote.text, lang)}
              </p>
              <p className="mt-2.5 text-sm text-earth-muted sm:text-base">
                {tLoc(mission.whyGauSeva.quote.meaning, lang)}
              </p>
            </blockquote>
          )}
        </div>
      </section>

      {/* Four Mission Pillars — Hairline Editorial List */}
      <section className="border-b border-sand bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title={tLoc(mission.points.title, lang)} />
          <div className="mt-10 divide-y divide-sand border-y border-sand">
            {mission.points.items.map((item, idx) => (
              <div key={idx} className="grid gap-3 py-7 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-1">
                  <span className="font-display text-lg font-extrabold text-saffron-dark">0{idx + 1}</span>
                </div>
                <div className="md:col-span-4">
                  <h3 className="font-display text-xl font-bold text-earth-deep">{tLoc(item.title, lang)}</h3>
                </div>
                <div className="md:col-span-7">
                  <p className="text-base leading-relaxed text-earth-muted">{tLoc(item.body, lang)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Gau Seva Matters + Authentic Night Safety Photo */}
      <section className="bg-ivory py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
              {t('mission.whyEyebrow')}
            </p>
            <h2 className="font-display text-3xl text-earth-deep sm:text-4xl">
              {tLoc(mission.whyGauSeva.title, lang)}
            </h2>
            <p className="text-base leading-[1.85] text-earth-muted">{tLoc(mission.whyGauSeva.body, lang)}</p>

            <ul className="space-y-3.5 pt-2">
              {mission.whyGauSeva.points.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-3 text-base text-earth">
                  <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{tLoc(pt, lang)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-4">
              <Link
                to="/seva"
                className="inline-flex items-center gap-2 rounded bg-earth px-5 py-3 text-sm font-semibold text-ivory hover:bg-earth-deep transition-colors"
              >
                {t('nav.seva')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/donate"
                className="inline-flex items-center gap-2 rounded bg-saffron px-5 py-3 text-sm font-semibold text-white hover:bg-saffron-dark transition-colors"
              >
                {t('common.donateNow')}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="overflow-hidden rounded-md border border-sand bg-white p-2 shadow-soft">
              <SmartImage
                src="/media/legacy/gaushala/radium-belt-seva.jpg"
                alt={tLoc(mission.whyGauSeva.title, lang)}
                width={1100}
                className="aspect-[16/10] w-full rounded-[2px]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
