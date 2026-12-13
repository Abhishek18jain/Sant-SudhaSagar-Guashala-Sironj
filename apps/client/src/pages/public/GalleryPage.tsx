import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { GALLERY_CATEGORIES, type GalleryCategory } from '@jeevdaya/shared';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { Maximize2 } from 'lucide-react';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { optimizeImageUrl } from '../../utils/media';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { EmptyState, ErrorState, Pagination } from '../../components/ui/Primitives';
import { GalleryGridSkeleton } from '../../components/ui/Skeletons';

const FILTER_OPTIONS: ('all' | GalleryCategory)[] = ['all', ...GALLERY_CATEGORIES];

export function GalleryPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const [category, setCategory] = useState<'all' | GalleryCategory>('all');
  const [page, setPage] = useState(1);
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  const query = useQuery({
    queryKey: ['gallery', 'public', category, page],
    queryFn: () =>
      api.listGallery({
        page,
        limit: 24,
        category: category === 'all' ? undefined : category,
      }),
    placeholderData: keepPreviousData,
  });

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  const slides = items.map((img) => ({
    src: optimizeImageUrl(img.image.url, 1800),
    alt: tLoc(img.title, lang) || tLoc(img.image.alt, lang) || t('gallery.title'),
    title: tLoc(img.title, lang),
  }));

  return (
    <>
      <PageMeta title={`${t('gallery.title')} — ${t('brand.name')}`} description={t('gallery.subtitle')} />

      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">{t('gallery.eyebrow')}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-earth-deep sm:text-5xl">
            {t('gallery.title')}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-earth-muted">{t('gallery.subtitle')}</p>
        </div>
      </section>

      <section className="bg-ivory py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Category Filter Bar */}
          <div
            className="mb-10 flex flex-wrap justify-center gap-2 border-b border-sand pb-6"
            role="tablist"
            aria-label="Gallery categories"
          >
            {FILTER_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={clsx(
                  'rounded border px-4 py-2 text-sm font-medium transition-colors cursor-pointer',
                  category === cat
                    ? 'border-earth bg-earth text-ivory'
                    : 'border-sand bg-white text-earth hover:border-earth/40 hover:bg-cream',
                )}
              >
                {t(`gallery.categories.${cat}`)}
              </button>
            ))}
          </div>

          {query.isLoading ? (
            <GalleryGridSkeleton count={9} />
          ) : query.isError ? (
            <ErrorState onRetry={() => void query.refetch()} />
          ) : items.length === 0 ? (
            <EmptyState title={t('gallery.empty')} />
          ) : (
            <>
              <div
                className={clsx(
                  'grid gap-6 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-3',
                  query.isFetching && 'opacity-65',
                )}
              >
                {items.map((item, idx) => {
                  const caption = tLoc(item.title, lang);
                  const desc = tLoc(item.description, lang);
                  return (
                    <figure
                      key={item._id}
                      className="group overflow-hidden rounded-md border border-sand bg-white shadow-soft transition-colors hover:border-earth/30"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="relative block aspect-[4/3] w-full overflow-hidden bg-cream text-left cursor-pointer"
                      >
                        <SmartImage
                          src={item.image.url}
                          alt={caption || tLoc(item.image.alt, lang) || t('gallery.title')}
                          width={900}
                          priority={idx < 3}
                          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-earth-deep/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <Maximize2 className="h-4 w-4" />
                        </span>
                      </button>
                      {(caption || desc) && (
                        <figcaption className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            {caption && <p className="font-display text-sm font-bold text-earth-deep">{caption}</p>}
                            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-saffron-dark">
                              {t(`gallery.categories.${item.category}`)}
                            </span>
                          </div>
                          {desc && <p className="mt-1 text-xs leading-relaxed text-earth-muted">{desc}</p>}
                        </figcaption>
                      )}
                    </figure>
                  );
                })}
              </div>

              {meta && (
                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  isLoading={query.isFetching}
                  onPageChange={(p) => {
                    setPage(p);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}
            </>
          )}
        </div>
      </section>

      <Lightbox
        open={lightboxIdx >= 0}
        index={lightboxIdx}
        close={() => setLightboxIdx(-1)}
        slides={slides}
      />
    </>
  );
}
