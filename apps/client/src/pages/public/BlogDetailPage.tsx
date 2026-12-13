import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import DOMPurify from 'dompurify';
import { ArrowLeft, Calendar, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { formatDate, tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { EmptyState } from '../../components/ui/Primitives';
import { BlogDetailSkeleton } from '../../components/ui/Skeletons';

export function BlogDetailPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const lang = useCurrentLang();

  const query = useQuery({
    queryKey: ['blogs', 'detail', slug],
    queryFn: () => api.getBlogBySlug(slug ?? ''),
    enabled: Boolean(slug),
    retry: false,
  });

  if (query.isLoading) {
    return <BlogDetailSkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          title={t('blog.notFound')}
          action={
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 rounded bg-earth px-4 py-2 text-sm font-medium text-ivory"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('common.backToBlog')}
            </Link>
          }
        />
      </div>
    );
  }

  const post = query.data;
  const title = tLoc(post.title, lang);
  const seoTitle = tLoc(post.seo?.title, lang) || `${title} — ${t('brand.name')}`;
  const seoDesc = tLoc(post.seo?.description, lang) || tLoc(post.excerpt, lang);
  const safeHtml = DOMPurify.sanitize(tLoc(post.content, lang));

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t('common.copied'));
    } catch {
      toast.error(t('common.errorTitle'));
    }
  };

  return (
    <>
      <PageMeta title={seoTitle} description={seoDesc} ogImage={post.coverImage?.url} />

      <article className="bg-ivory py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-earth-muted hover:text-saffron-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('common.backToBlog')}
          </Link>

          <header className="mt-6 border-b border-sand pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-earth-muted">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-saffron-dark" />
                {t('blog.publishedOn')}: {formatDate(post.publishedAt ?? post.createdAt, lang)}
              </span>
              <button
                type="button"
                onClick={() => void copyLink()}
                className="inline-flex items-center gap-1.5 rounded border border-sand bg-white px-3 py-1.5 text-xs font-medium text-earth hover:bg-cream cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5" />
                {t('blog.share')}
              </button>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-earth-deep sm:text-4xl lg:text-[2.6rem]">
              {title}
            </h1>
          </header>

          {post.coverImage?.url && (
            <figure className="mt-8 overflow-hidden rounded-md border border-sand bg-white p-2 shadow-soft">
              <SmartImage
                src={post.coverImage.url}
                alt={tLoc(post.coverImage.alt, lang) || title}
                width={1400}
                priority
                className="aspect-[16/10] w-full rounded-[2px]"
              />
            </figure>
          )}

          <div
            className="editorial-prose mt-9 rounded-md border border-sand bg-white p-6 sm:p-10 shadow-soft"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      </article>
    </>
  );
}
