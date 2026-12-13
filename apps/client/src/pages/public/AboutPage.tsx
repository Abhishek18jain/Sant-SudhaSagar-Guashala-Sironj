import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { ErrorState, SectionHeader } from '../../components/ui/Primitives';
import { AboutPageSkeleton } from '../../components/ui/Skeletons';
import { Reveal } from '../../components/public/Reveal';

export function AboutPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const query = useQuery({ queryKey: ['content', 'about'], queryFn: () => api.getContent('about') });

  if (query.isLoading) {
    return <AboutPageSkeleton />;
  }
  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <ErrorState onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const about = query.data;
  const paragraphs = tLoc(about.intro.body, lang)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const milestones = t('home.milestones', { returnObjects: true }) as { year: string; text: string }[];

  return (
    <>
      <PageMeta
        title={`${t('nav.about')} — ${t('brand.name')}`}
        description={tLoc(about.hero.subtitle, lang)}
      />

      {/* Editorial Page Hero */}
      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-px w-7 bg-saffron" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
                {t('about.eyebrow')}
              </p>
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-tight text-earth-deep sm:text-5xl">
              {tLoc(about.hero.title, lang)}
            </h1>
            <p className="text-lg leading-relaxed text-earth-muted">{tLoc(about.hero.subtitle, lang)}</p>
          </div>
          {about.hero.image?.url && (
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-md border border-sand bg-white p-2 shadow-card">
                <SmartImage
                  src={about.hero.image.url}
                  alt={tLoc(about.hero.title, lang)}
                  width={1200}
                  priority
                  className="aspect-[16/10] w-full rounded-[2px]"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Storytelling 2-Column Editorial Spread */}
      <section className="border-b border-sand bg-ivory py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Sticky Timeline Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-md border border-sand bg-white p-6 shadow-soft">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
                {t('about.milestonesTitle')}
              </h2>
              <ol className="mt-5 space-y-5 border-l-2 border-sand pl-4">
                {Array.isArray(milestones) &&
                  milestones.map((m, idx) => (
                    <li key={idx} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-saffron"
                      />
                      <p className="text-xs font-bold uppercase tracking-wider text-earth-deep">{m.year}</p>
                      <p className="mt-1 text-xs leading-relaxed text-earth-muted">{m.text}</p>
                    </li>
                  ))}
              </ol>
            </div>

            {/* Authentic Sanctuary Shelter Yard Photo */}
            <div className="overflow-hidden rounded-md border border-sand bg-white p-3 shadow-soft">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                {t('about.heritageTitle')}
              </p>
              <SmartImage
                src="/media/legacy/gaushala/shelter-wide.jpg"
                alt={t('brand.name')}
                width={800}
                className="aspect-[4/3] w-full rounded bg-cream/40"
              />
            </div>
          </aside>

          {/* Main Authentic Foundation Narrative */}
          <div className="lg:col-span-8 space-y-8">
            <Reveal>
              <h2 className="font-display text-3xl text-earth-deep sm:text-4xl">{tLoc(about.intro.title, lang)}</h2>
              <div className="mt-6 space-y-5 text-base leading-[1.9] text-earth sm:text-[1.07rem]">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </Reveal>

            {tLoc(about.story.body, lang) && (
              <Reveal className="border-l-4 border-saffron bg-white p-6 sm:p-8 shadow-soft rounded-r-md">
                <h3 className="font-display text-2xl text-earth-deep">{tLoc(about.story.title, lang)}</h3>
                <p className="mt-3 text-base leading-[1.85] text-earth-muted">{tLoc(about.story.body, lang)}</p>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* Core Values — Clean Hairline Columns */}
      {about.values.items.length > 0 && (
        <section className="border-b border-sand bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader title={tLoc(about.values.title, lang)} />
            <div className="mt-10 grid gap-8 border-t border-sand pt-8 md:grid-cols-3">
              {about.values.items.map((val, idx) => (
                <div key={idx} className="space-y-2.5 md:border-r md:border-sand md:pr-8 md:last:border-r-0">
                  <span className="font-display text-sm font-bold text-saffron-dark">0{idx + 1}</span>
                  <h3 className="font-display text-2xl text-earth-deep">{tLoc(val.title, lang)}</h3>
                  <p className="text-sm leading-relaxed text-earth-muted">{tLoc(val.body, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reasons to Join */}
      {about.reasons.items.length > 0 && (
        <section className="border-b border-sand bg-cream/65 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader title={tLoc(about.reasons.title, lang)} />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {about.reasons.items.map((item, idx) => (
                <div key={idx} className="rounded-md border border-sand bg-white p-6">
                  <CheckCircle2 className="h-5 w-5 text-sage-dark" />
                  <h3 className="mt-3.5 font-display text-lg font-bold text-earth-deep">{tLoc(item.title, lang)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-earth-muted">{tLoc(item.body, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Volunteer Group Photographs */}
      {about.photos.images.length > 0 && (
        <section className="bg-ivory py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeader
              title={t('about.teamPhotosTitle')}
              subtitle={tLoc(about.photos.caption, lang)}
              action={
                <Link
                  to="/team"
                  className="inline-flex items-center gap-2 rounded bg-earth px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-earth-deep transition-colors"
                >
                  {t('about.meetFullTeam')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {about.photos.images.map((img, idx) => (
                <div key={idx} className="overflow-hidden rounded-md border border-sand bg-white p-2 shadow-soft">
                  <SmartImage
                    src={img.url}
                    alt={tLoc(img.alt, lang) || t('about.teamPhotosTitle')}
                    width={1200}
                    className="aspect-[16/10] w-full rounded-[2px]"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
