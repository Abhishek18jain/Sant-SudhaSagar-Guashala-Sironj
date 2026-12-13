import { useState } from 'react';
import { Link } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Calendar, Search, X } from 'lucide-react';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { formatDate, tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState, Pagination } from '../../components/ui/Primitives';
import { BlogListSkeleton } from '../../components/ui/Skeletons';

export function BlogListPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  const query = useQuery({
    queryKey: ['blogs', 'public', page, submittedQuery],
    queryFn: () => api.listBlogs({ page, limit: 9, q: submittedQuery || undefined }),
    placeholderData: keepPreviousData,
  });

  const posts = query.data?.data ?? [];
  const meta = query.data?.meta;
  const showFeatured = page === 1 && !submittedQuery && posts.length > 0;
  const featured = showFeatured ? posts[0] : null;
  const restPosts = showFeatured ? posts.slice(1) : posts;

  return (
    <>
      <PageMeta title={`${t('blog.title')} — ${t('brand.name')}`} description={t('blog.subtitle')} />

      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">{t('blog.eyebrow')}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-earth-deep sm:text-5xl">
            {t('blog.title')}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-earth-muted">{t('blog.subtitle')}</p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmittedQuery(search.trim());
              setPage(1);
            }}
            className="mx-auto mt-8 flex max-w-md gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-earth-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('blog.searchPlaceholder')}
                className="w-full rounded border border-sand bg-white py-2.5 pl-10 pr-3 text-sm text-earth focus:border-saffron focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded bg-earth px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-earth-deep cursor-pointer"
            >
              {t('common.search').replace('...', '')}
            </button>
          </form>
        </div>
      </section>

      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {query.isLoading ? (
            <BlogListSkeleton />
          ) : query.isError ? (
            <ErrorState onRetry={() => void query.refetch()} />
          ) : posts.length === 0 ? (
            <EmptyState
              title={t('blog.empty')}
              action={
                submittedQuery ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch('');
                      setSubmittedQuery('');
                      setPage(1);
                    }}
                  >
                    <X className="h-4 w-4" />
                    {t('common.all')}
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className={clsx('space-y-12 transition-opacity duration-200', query.isFetching && 'opacity-65')}>
              {/* Featured Lead Article */}
              {featured && (
                <article className="grid items-center gap-8 overflow-hidden rounded-md border border-sand bg-white shadow-soft lg:grid-cols-12">
                  {featured.coverImage?.url && (
                    <Link to={`/blog/${featured.slug}`} className="block lg:col-span-7 overflow-hidden bg-cream">
                      <SmartImage
                        src={featured.coverImage.url}
                        alt={tLoc(featured.title, lang)}
                        width={1200}
                        priority
                        className="aspect-[16/10] w-full transition-transform duration-300 hover:scale-[1.02]"
                      />
                    </Link>
                  )}
                  <div className="p-6 sm:p-8 lg:col-span-5 space-y-3.5">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="rounded bg-saffron-soft px-2.5 py-1 font-semibold uppercase tracking-wider text-saffron-dark">
                        {t('blog.featured')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-earth-muted">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(featured.publishedAt ?? featured.createdAt, lang)}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-bold leading-snug text-earth-deep sm:text-3xl">
                      <Link to={`/blog/${featured.slug}`} className="hover:text-saffron-dark">
                        {tLoc(featured.title, lang)}
                      </Link>
                    </h2>
                    <p className="text-sm leading-relaxed text-earth-muted sm:text-base">
                      {tLoc(featured.excerpt, lang)}
                    </p>
                    <Link
                      to={`/blog/${featured.slug}`}
                      className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
                    >
                      {t('common.readMore')}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              )}

              {/* Remaining Articles Grid */}
              {restPosts.length > 0 && (
                <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                  {restPosts.map((post) => (
                    <article
                      key={post._id}
                      className="flex flex-col overflow-hidden rounded-md border border-sand bg-white shadow-soft transition-colors hover:border-earth/30"
                    >
                      {post.coverImage?.url && (
                        <Link to={`/blog/${post.slug}`} className="block overflow-hidden bg-cream">
                          <SmartImage
                            src={post.coverImage.url}
                            alt={tLoc(post.title, lang)}
                            width={800}
                            className="aspect-[16/10] w-full transition-transform duration-300 hover:scale-[1.03]"
                          />
                        </Link>
                      )}
                      <div className="flex flex-1 flex-col p-6">
                        <p className="inline-flex items-center gap-1.5 text-xs text-earth-muted">
                          <Calendar className="h-3.5 w-3.5 text-saffron-dark" />
                          {formatDate(post.publishedAt ?? post.createdAt, lang)}
                        </p>
                        <h3 className="mt-2 font-display text-xl font-bold leading-snug text-earth-deep">
                          <Link to={`/blog/${post.slug}`} className="hover:text-saffron-dark">
                            {tLoc(post.title, lang)}
                          </Link>
                        </h3>
                        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-earth-muted line-clamp-3">
                          {tLoc(post.excerpt, lang)}
                        </p>
                        <Link
                          to={`/blog/${post.slug}`}
                          className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
                        >
                          {t('common.readMore')}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}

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
            </div>
          )}
        </div>
      </section>
    </>
  );
}
