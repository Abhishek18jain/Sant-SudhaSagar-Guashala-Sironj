import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { ArrowRight, Calendar, Clock, HeartHandshake, Mail, MapPin, Maximize2, Phone } from 'lucide-react';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { formatDate, tLoc } from '../../utils/format';
import { optimizeImageUrl } from '../../utils/media';
import { useSiteBootstrap } from '../../hooks/useSiteBootstrap';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { ErrorState, SectionHeader, Skeleton } from '../../components/ui/Primitives';
import { Reveal } from '../../components/public/Reveal';

const HELP_ROUTE: Record<string, string> = {
  donate: '/donate',
  contact: '/contact',
  volunteer: '/contact?subject=volunteer',
  seva: '/seva',
  gallery: '/gallery',
};

export function HomePage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { data: bootstrap } = useSiteBootstrap();
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  const homeQuery = useQuery({ queryKey: ['content', 'home'], queryFn: () => api.getContent('home') });
  const missionQuery = useQuery({ queryKey: ['content', 'mission'], queryFn: () => api.getContent('mission') });
  const sevaQuery = useQuery({ queryKey: ['content', 'seva'], queryFn: () => api.getContent('seva') });
  const teamQuery = useQuery({ queryKey: ['team', 'public'], queryFn: api.listPublicTeam });
  const blogsQuery = useQuery({ queryKey: ['blogs', 'home'], queryFn: () => api.listBlogs({ page: 1, limit: 3 }) });
  const galleryQuery = useQuery({
    queryKey: ['gallery', 'home'],
    queryFn: () => api.listGallery({ page: 1, limit: 6, featured: true }),
  });

  if (homeQuery.isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <ErrorState onRetry={() => void homeQuery.refetch()} />
      </div>
    );
  }

  const home = homeQuery.data;
  const mission = missionQuery.data;
  const seva = sevaQuery.data;
  const teamPreview = (teamQuery.data ?? []).slice(0, 4);
  const blogs = blogsQuery.data?.data ?? [];
  const gallery = galleryQuery.data?.data ?? [];
  const siteName = bootstrap ? tLoc(bootstrap.settings.siteName, lang) : t('brand.name');
  const milestones = t('home.milestones', { returnObjects: true }) as { year: string; text: string }[];

  const [leadSeva, ...otherSeva] = seva?.activities ?? [];
  const [leadBlog, ...otherBlogs] = blogs;

  // Ensure hero image always uses /media/legacy/hero-banner.jpg (never falls back to shelter-wide.jpg)
  const rawHeroUrl = home?.hero.image?.url;
  const heroImageUrl =
    !rawHeroUrl || rawHeroUrl === '/media/legacy/gaushala/shelter-wide.jpg'
      ? '/media/legacy/hero-banner.jpg'
      : rawHeroUrl;
  const isOfficialBanner = heroImageUrl === '/media/legacy/hero-banner.jpg';

  const gallerySlides = gallery.slice(0, 5).map((item) => ({
    src: optimizeImageUrl(item.image.url, 1800),
    alt: tLoc(item.title, lang) || siteName,
    title: tLoc(item.title, lang),
  }));

  return (
    <>
      <PageMeta
        title={siteName}
        description={bootstrap ? tLoc(bootstrap.settings.metaDescription, lang) : undefined}
        ogImage={bootstrap?.settings.ogImage?.url || '/media/legacy/hero-banner.jpg'}
      />

      {/* 1. EDITORIAL SPLIT HERO — Warm Ivory canvas, dignified uncropped official banner */}
      <section className="border-b border-sand bg-ivory">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy */}
            <div className="lg:col-span-6 space-y-6">
              {homeQuery.isLoading ? (
                <div className="space-y-4" aria-busy="true">
                  <Skeleton className="h-4 w-56" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-4/5" />
                  <div className="flex gap-3 pt-2">
                    <Skeleton className="h-12 w-40" />
                    <Skeleton className="h-12 w-36" />
                  </div>
                  <div className="grid grid-cols-3 gap-4 border-t border-sand pt-6">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                </div>
              ) : home ? (
                <>
                  <div className="inline-flex items-center gap-2.5">
                    <span className="h-px w-8 bg-saffron" aria-hidden="true" />
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
                      {tLoc(home.hero.eyebrow, lang)}
                    </p>
                  </div>

                  <h1 className="font-display text-4xl font-extrabold leading-[1.16] text-earth-deep sm:text-5xl lg:text-[3.3rem]">
                    {tLoc(home.hero.title, lang)}
                  </h1>

                  <p className="max-w-xl text-base leading-[1.8] text-earth-muted sm:text-lg">
                    {tLoc(home.hero.subtitle, lang)}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <Link
                      to="/donate"
                      className="inline-flex items-center gap-2 rounded bg-saffron px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-saffron-dark sm:text-base"
                    >
                      <HeartHandshake className="h-5 w-5" />
                      {t('common.donateNow')}
                    </Link>
                    <Link
                      to="/about"
                      className="inline-flex items-center gap-2 rounded border border-earth/30 bg-white px-6 py-3.5 text-sm font-semibold text-earth-deep transition-colors hover:border-earth hover:bg-cream sm:text-base"
                    >
                      {t('nav.about')}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>

                  {/* Verified Institutional Facts Bar (from legacy about.ejs) */}
                  <dl className="mt-4 grid grid-cols-3 gap-4 border-t border-sand pt-6">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                        {t('home.trustFacts.foundedLabel')}
                      </dt>
                      <dd className="mt-1 font-display text-lg font-bold text-earth-deep sm:text-xl">
                        {t('home.trustFacts.foundedValue')}
                      </dd>
                    </div>
                    <div className="border-l border-sand pl-4">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                        {t('home.trustFacts.shelterLabel')}
                      </dt>
                      <dd className="mt-1 font-display text-lg font-bold text-earth-deep sm:text-xl">
                        {t('home.trustFacts.shelterValue')}
                      </dd>
                    </div>
                    <div className="border-l border-sand pl-4">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                        {t('home.trustFacts.locationLabel')}
                      </dt>
                      <dd className="mt-1 font-display text-sm font-bold leading-snug text-earth-deep sm:text-base">
                        {t('home.trustFacts.locationValue')}
                      </dd>
                    </div>
                  </dl>
                </>
              ) : null}
            </div>

            {/* Official Hero Banner — Uncropped, Respectful Institutional Framing */}
            <div className="lg:col-span-6">
              {homeQuery.isLoading ? (
                <Skeleton className="aspect-[1280/851] w-full rounded-md" />
              ) : (
                <figure className="overflow-hidden rounded-md border border-saffron/35 bg-white p-2 shadow-card">
                  <SmartImage
                    src={heroImageUrl}
                    alt={tLoc(home?.hero.image?.alt, lang) || siteName}
                    width={1400}
                    fit={isOfficialBanner ? 'contain' : 'cover'}
                    priority
                    className="aspect-[1280/851] w-full rounded-[3px] bg-[#F7E59D]"
                  />
                  <figcaption className="flex items-center justify-between gap-2 px-2 pt-2.5 pb-1 text-xs text-earth-muted">
                    <span className="font-medium text-earth-deep">{siteName}</span>
                    <span>{t('brand.location')}</span>
                  </figcaption>
                </figure>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. MISSION & JEEV DAYA EDITORIAL SPREAD — Soft Cream, hairline pillars */}
      <section className="border-b border-sand bg-cream/75 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {missionQuery.isLoading ? (
            <div className="grid gap-12 lg:grid-cols-12" aria-busy="true">
              <div className="lg:col-span-5 space-y-5">
                <Skeleton className="aspect-[4/3] w-full rounded-md" />
                <Skeleton className="h-20 w-full" />
              </div>
              <div className="lg:col-span-7 space-y-4">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            </div>
          ) : missionQuery.isError ? (
            <ErrorState onRetry={() => void missionQuery.refetch()} />
          ) : mission ? (
            <Reveal className="grid items-start gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-6">
                <div className="overflow-hidden rounded-md border border-sand bg-white p-2 shadow-soft">
                  <SmartImage
                    src="/media/legacy/gaushala/mother-calf.jpg"
                    alt={tLoc(mission.intro.title, lang)}
                    width={900}
                    className="aspect-[4/3] w-full rounded-[2px]"
                  />
                </div>
                <blockquote className="border-l-2 border-saffron py-1 pl-5">
                  <p className="font-serif-accent text-2xl text-earth-deep sm:text-[1.7rem]">
                    {tLoc(mission.whyGauSeva.quote.text, lang)}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-earth-muted">
                    {tLoc(mission.whyGauSeva.quote.meaning, lang)}
                  </p>
                </blockquote>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
                  {t('home.missionEyebrow')}
                </p>
                <h2 className="mt-2 font-display text-3xl text-earth-deep sm:text-4xl">
                  {tLoc(mission.intro.title, lang)}
                </h2>
                <p className="mt-4 text-base leading-[1.8] text-earth-muted">{tLoc(mission.intro.body, lang)}</p>

                <ol className="mt-8 divide-y divide-sand border-y border-sand">
                  {mission.points.items.slice(0, 4).map((pt, idx) => (
                    <li key={idx} className="grid gap-2 py-4 sm:grid-cols-12 sm:gap-4">
                      <span className="font-display text-sm font-bold text-saffron-dark sm:col-span-1">
                        0{idx + 1}
                      </span>
                      <div className="sm:col-span-11">
                        <h3 className="font-display text-lg font-bold text-earth-deep">{tLoc(pt.title, lang)}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-earth-muted">{tLoc(pt.body, lang)}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-7">
                  <Link
                    to="/mission"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-earth-deep transition-colors hover:text-saffron-dark"
                  >
                    {t('home.missionCta')}
                    <ArrowRight className="h-4 w-4 text-saffron-dark" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {/* 3. SEVA ACTIVITIES — Editorial Lead Spotlight + Clean Photo Grid (White) */}
      <section className="border-b border-sand bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={t('home.sevaEyebrow')}
            title={t('home.sevaTitle')}
            action={
              <Link
                to="/seva"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
              >
                {t('home.sevaViewAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          {sevaQuery.isLoading ? (
            <div className="mt-10 space-y-8" aria-busy="true">
              <Skeleton className="h-72 w-full rounded-md" />
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-64 w-full rounded-md" />
                ))}
              </div>
            </div>
          ) : sevaQuery.isError ? (
            <div className="mt-8">
              <ErrorState onRetry={() => void sevaQuery.refetch()} />
            </div>
          ) : seva && seva.activities.length > 0 ? (
            <>
              {leadSeva && (
                <Reveal className="mt-10 grid items-center gap-8 overflow-hidden rounded-md border border-sand bg-ivory/70 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <SmartImage
                      src={leadSeva.image?.url}
                      alt={tLoc(leadSeva.title, lang)}
                      width={1100}
                      className="aspect-[16/10] w-full"
                    />
                  </div>
                  <div className="space-y-3 p-6 sm:p-8 lg:col-span-5 lg:pr-10">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
                      01 · {t('seva.eyebrow')}
                    </span>
                    <h3 className="font-display text-2xl text-earth-deep sm:text-3xl">
                      {tLoc(leadSeva.title, lang)}
                    </h3>
                    <p className="text-sm leading-[1.8] text-earth-muted sm:text-base">
                      {tLoc(leadSeva.body, lang)}
                    </p>
                    <Link
                      to="/seva"
                      className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
                    >
                      {t('common.learnMore')}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Reveal>
              )}

              <div className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {otherSeva.slice(0, 5).map((act, idx) => (
                  <Reveal key={idx} delay={idx * 0.04} className="group flex flex-col">
                    <div className="overflow-hidden rounded-md border border-sand bg-cream">
                      <SmartImage
                        src={act.image?.url}
                        alt={tLoc(act.title, lang)}
                        width={760}
                        className="aspect-[16/10] w-full"
                        imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="mt-4 flex-1 border-b border-sand/80 pb-5">
                      <span className="text-xs font-semibold text-saffron-dark">0{idx + 2}</span>
                      <h3 className="mt-1 font-display text-xl text-earth-deep">{tLoc(act.title, lang)}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-earth-muted">{tLoc(act.body, lang)}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </section>

      {/* 4. ABOUT & ON-GROUND MILESTONES (Warm Ivory) */}
      {home && (
        <section className="border-b border-sand bg-ivory py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">
                  {t('home.aboutEyebrow')}
                </p>
                <h2 className="font-display text-3xl leading-tight text-earth-deep sm:text-4xl">
                  {tLoc(home.intro.title, lang)}
                </h2>
                <p className="text-base leading-[1.85] text-earth-muted">{tLoc(home.intro.body, lang)}</p>

                <div className="space-y-3.5 pt-2">
                  {Array.isArray(milestones) &&
                    milestones.map((m, idx) => (
                      <div key={idx} className="flex items-start gap-4 border-l-2 border-sand pl-4">
                        <span className="min-w-[82px] shrink-0 rounded bg-cream px-2 py-0.5 text-center text-xs font-bold text-earth-deep">
                          {m.year}
                        </span>
                        <p className="text-sm leading-relaxed text-earth">{m.text}</p>
                      </div>
                    ))}
                </div>

                <div className="pt-3">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 rounded border border-earth/30 bg-white px-5 py-2.5 text-sm font-semibold text-earth-deep transition-colors hover:border-earth hover:bg-cream"
                  >
                    {t('home.aboutCta')}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="overflow-hidden rounded-md border border-sand bg-white p-2 shadow-soft">
                  <SmartImage
                    src="/media/legacy/about-team-1.jpg"
                    alt={t('about.teamPhotosTitle')}
                    width={1100}
                    className="aspect-[16/10] w-full rounded-[2px]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="overflow-hidden rounded-md border border-sand bg-white p-1.5 shadow-soft">
                    <SmartImage
                      src="/media/legacy/gaushala/vet-care.jpg"
                      alt={t('nav.seva')}
                      width={600}
                      className="aspect-[4/3] w-full rounded-[2px]"
                    />
                  </div>
                  <div className="overflow-hidden rounded-md border border-sand bg-white p-1.5 shadow-soft">
                    <SmartImage
                      src="/media/legacy/gaushala/laddoo-making.jpg"
                      alt={t('nav.mission')}
                      width={600}
                      className="aspect-[4/3] w-full rounded-[2px]"
                    />
                  </div>
                </div>
              </div>
            </Reveal>

            {home.stats.visible && home.stats.items.length > 0 && (
              <div className="mt-14 grid gap-6 border-t border-sand pt-10 sm:grid-cols-2 lg:grid-cols-4">
                {home.stats.items.map((stat, idx) => (
                  <div key={idx} className="border-l-2 border-saffron pl-5">
                    <p className="font-display text-3xl font-extrabold text-earth-deep">{stat.value}</p>
                    <p className="mt-1 text-sm text-earth-muted">{tLoc(stat.label, lang)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. TEAM PREVIEW — Leadership & Office Bearers (Soft Cream) */}
      <section className="border-b border-sand bg-cream/70 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={t('home.teamEyebrow')}
            title={t('home.teamTitle')}
            subtitle={t('home.teamSubtitle')}
            action={
              <Link
                to="/team"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
              >
                {t('home.teamViewAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          {teamQuery.isLoading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-md border border-sand bg-white">
                  <Skeleton className="aspect-[4/5] w-full rounded-none" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-5 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : teamQuery.isError ? (
            <div className="mt-8">
              <ErrorState onRetry={() => void teamQuery.refetch()} />
            </div>
          ) : teamPreview.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {teamPreview.map((member) => {
                const name = tLoc(member.name, lang);
                const role = tLoc(member.designation, lang);
                return (
                  <article
                    key={member._id}
                    className="overflow-hidden rounded-md border border-sand bg-white shadow-soft"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden bg-cream">
                      <SmartImage
                        src={member.photo?.url}
                        alt={role ? `${name} — ${role}` : name}
                        width={600}
                        objectPosition="center top"
                        fallbackLabel={name}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="border-t border-sand/60 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-saffron-dark">{role}</p>
                      <h3 className="mt-1 font-display text-lg font-bold text-earth-deep">{name}</h3>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      {/* 6. GALLERY PREVIEW — Curated Editorial Mosaic with Lightbox (White) */}
      <section className="border-b border-sand bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={t('home.galleryEyebrow')}
            title={t('home.galleryTitle')}
            action={
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
              >
                {t('common.viewAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          {galleryQuery.isLoading ? (
            <div className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2" aria-busy="true">
              <Skeleton className="aspect-[4/3] lg:col-span-6 lg:row-span-2 lg:aspect-auto lg:h-full rounded-md" />
              <Skeleton className="aspect-[4/3] lg:col-span-3 rounded-md" />
              <Skeleton className="aspect-[4/3] lg:col-span-3 rounded-md" />
              <Skeleton className="aspect-[4/3] lg:col-span-3 rounded-md" />
              <Skeleton className="aspect-[4/3] lg:col-span-3 rounded-md" />
            </div>
          ) : galleryQuery.isError ? (
            <div className="mt-8">
              <ErrorState onRetry={() => void galleryQuery.refetch()} />
            </div>
          ) : gallery.length > 0 ? (
            <div className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2">
              {gallery.slice(0, 5).map((item, idx) => {
                const title = tLoc(item.title, lang) || siteName;
                const span =
                  idx === 0
                    ? 'lg:col-span-6 lg:row-span-2 aspect-[4/3] lg:aspect-auto lg:h-full'
                    : 'lg:col-span-3 aspect-[4/3]';
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className={`group relative overflow-hidden rounded-md border border-sand bg-cream text-left cursor-pointer ${span}`}
                  >
                    <SmartImage
                      src={item.image.url}
                      alt={title}
                      width={idx === 0 ? 1100 : 720}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-earth-deep/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </span>
                    {tLoc(item.title, lang) && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-earth-deep/95 via-earth-deep/60 to-transparent px-4 pb-3 pt-8 text-xs font-semibold text-white">
                        {tLoc(item.title, lang)}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      {/* 7. LATEST BLOG POSTS — Featured Lead + Editorial List (Warm Ivory) */}
      <section className="border-b border-sand bg-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={t('home.latestBlogEyebrow')}
            title={t('home.latestBlogTitle')}
            action={
              <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
              >
                {t('common.viewAll')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          {blogsQuery.isLoading ? (
            <div className="mt-10 grid gap-8 lg:grid-cols-12" aria-busy="true">
              <Skeleton className="h-96 rounded-md lg:col-span-7" />
              <div className="space-y-6 lg:col-span-5">
                <Skeleton className="h-44 rounded-md" />
                <Skeleton className="h-44 rounded-md" />
              </div>
            </div>
          ) : blogsQuery.isError ? (
            <div className="mt-8">
              <ErrorState onRetry={() => void blogsQuery.refetch()} />
            </div>
          ) : blogs.length > 0 ? (
            <div className="mt-10 grid gap-8 lg:grid-cols-12">
              {leadBlog && (
                <article className="flex flex-col overflow-hidden rounded-md border border-sand bg-white shadow-soft lg:col-span-7">
                  {leadBlog.coverImage?.url && (
                    <Link to={`/blog/${leadBlog.slug}`} className="block overflow-hidden bg-cream">
                      <SmartImage
                        src={leadBlog.coverImage.url}
                        alt={tLoc(leadBlog.title, lang)}
                        width={1000}
                        className="aspect-[16/9] w-full"
                        imgClassName="transition-transform duration-300 hover:scale-[1.02]"
                      />
                    </Link>
                  )}
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <p className="inline-flex items-center gap-1.5 text-xs font-medium text-earth-muted">
                      <Calendar className="h-3.5 w-3.5 text-saffron-dark" />
                      {formatDate(leadBlog.publishedAt ?? leadBlog.createdAt, lang)}
                    </p>
                    <h3 className="mt-2 font-display text-2xl leading-snug text-earth-deep">
                      <Link to={`/blog/${leadBlog.slug}`} className="hover:text-saffron-dark">
                        {tLoc(leadBlog.title, lang)}
                      </Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-earth-muted line-clamp-3 sm:text-base">
                      {tLoc(leadBlog.excerpt, lang)}
                    </p>
                    <Link
                      to={`/blog/${leadBlog.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
                    >
                      {t('common.readMore')}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              )}

              <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                {otherBlogs.map((post) => (
                  <article
                    key={post._id}
                    className="flex flex-col gap-4 rounded-md border border-sand bg-white p-5 shadow-soft sm:flex-row"
                  >
                    {post.coverImage?.url && (
                      <Link
                        to={`/blog/${post.slug}`}
                        className="block shrink-0 overflow-hidden rounded bg-cream sm:w-36"
                      >
                        <SmartImage
                          src={post.coverImage.url}
                          alt={tLoc(post.title, lang)}
                          width={480}
                          className="aspect-[16/10] w-full sm:aspect-square sm:h-full"
                        />
                      </Link>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-xs text-earth-muted">
                        {formatDate(post.publishedAt ?? post.createdAt, lang)}
                      </p>
                      <h3 className="mt-1 font-display text-lg leading-snug text-earth-deep">
                        <Link to={`/blog/${post.slug}`} className="hover:text-saffron-dark">
                          {tLoc(post.title, lang)}
                        </Link>
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-earth-muted line-clamp-2">
                        {tLoc(post.excerpt, lang)}
                      </p>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-saffron-dark hover:text-earth-deep"
                      >
                        {t('common.readMore')}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* 8. SINGLE FOCUSED SUPPORT & CONTRIBUTION BAND (Deep Earth Brown) */}
      {home && (
        <section className="bg-earth py-16 text-ivory sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-soft">
                  {t('donate.eyebrow')}
                </p>
                <h2 className="font-display text-3xl text-white sm:text-4xl">{tLoc(home.ctaBand.title, lang)}</h2>
                <p className="text-base leading-relaxed text-ivory/80">{tLoc(home.ctaBand.body, lang)}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to="/donate"
                    className="inline-flex items-center gap-2 rounded bg-saffron px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-saffron-dark"
                  >
                    <HeartHandshake className="h-4 w-4" />
                    {t('common.donateNow')}
                  </Link>
                  <Link
                    to="/contact?subject=volunteer"
                    className="inline-flex items-center gap-2 rounded border border-ivory/30 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-ivory/10"
                  >
                    {t('home.joinVolunteer')}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {home.helpWays.items.map((way, idx) => (
                    <Link
                      key={idx}
                      to={HELP_ROUTE[way.link] ?? '/donate'}
                      className="group flex flex-col justify-between rounded-md border border-ivory/15 bg-earth-deep/55 p-5 transition-colors hover:border-saffron/70 hover:bg-earth-deep/85"
                    >
                      <div>
                        <h3 className="font-display text-lg font-bold text-white group-hover:text-saffron-soft">
                          {tLoc(way.title, lang)}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-ivory/75">{tLoc(way.body, lang)}</p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-saffron">
                        {t('common.learnMore')}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {bootstrap && (
              <div className="mt-12 grid gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/80 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                  <span>{tLoc(bootstrap.contact.address, lang)}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                  <a
                    href={`tel:${bootstrap.contact.phones[0]?.number.replace(/\s+/g, '')}`}
                    className="hover:text-white"
                  >
                    {bootstrap.contact.phones[0]?.number}
                  </a>
                </div>
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                  <a href={`mailto:${bootstrap.contact.email}`} className="break-all hover:text-white">
                    {bootstrap.contact.email}
                  </a>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                  <span>{tLoc(bootstrap.contact.hours, lang)}</span>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <Lightbox open={lightboxIdx >= 0} index={lightboxIdx} close={() => setLightboxIdx(-1)} slides={gallerySlides} />
    </>
  );
}
