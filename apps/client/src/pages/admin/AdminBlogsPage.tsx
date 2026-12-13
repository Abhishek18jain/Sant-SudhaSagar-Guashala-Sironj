import { useState } from 'react';
import { Link } from 'react-router';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { formatDate, tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { Button } from '../../components/ui/Button';
import { Badge, EmptyState, ErrorState, Pagination } from '../../components/ui/Primitives';
import { TableSkeleton } from '../../components/ui/Skeletons';
import { ConfirmDialog } from '../../components/ui/Modal';

export function AdminBlogsPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>('');
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'blogs', page, status, search],
    queryFn: () => api.listAdminBlogs({ page, limit: 12, status: status || undefined, q: search || undefined }),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteBlog,
    onSuccess: () => {
      toast.success(t('admin.deleted'));
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin', 'blogs'] });
      void qc.invalidateQueries({ queryKey: ['blogs'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Delete failed'),
  });

  const posts = query.data?.data ?? [];
  const meta = query.data?.meta;
  const hasFilters = Boolean(search || status);

  return (
    <>
      <PageMeta title={`${t('admin.nav.blogs')} — ${t('admin.title')}`} />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-admin-border pb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">{t('admin.nav.blogs')}</h1>
            <p className="mt-0.5 text-xs text-earth-muted">{meta?.total ?? posts.length} total posts</p>
          </div>
          <Link to="/admin/blogs/new">
            <Button>
              <Plus className="h-4 w-4" />
              {t('common.create')}
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-admin-border bg-white p-3.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-earth-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t('blog.searchPlaceholder')}
              className="w-full rounded border border-admin-border bg-admin-bg/50 py-2 pl-9 pr-3 text-sm focus:border-saffron focus:outline-none"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded border border-admin-border bg-white px-3 py-2 text-sm text-earth focus:border-saffron focus:outline-none"
          >
            <option value="">{t('common.all')}</option>
            <option value="published">{t('admin.dashboard.published')}</option>
            <option value="draft">{t('admin.dashboard.drafts')}</option>
          </select>
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                setStatus('');
                setPage(1);
              }}
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>

        {query.isLoading ? (
          <TableSkeleton rows={5} />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : posts.length === 0 ? (
          <EmptyState
            title={t('common.noResults')}
            action={
              hasFilters ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setStatus('');
                    setPage(1);
                  }}
                >
                  Clear Filters
                </Button>
              ) : (
                <Link to="/admin/blogs/new">
                  <Button size="sm">
                    <Plus className="h-4 w-4" /> {t('common.create')}
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <div
            className={clsx(
              'overflow-x-auto rounded-md border border-admin-border bg-white transition-opacity duration-200',
              query.isFetching && 'opacity-65',
            )}
          >
            <table className="w-full text-left text-sm">
              <thead className="border-b border-admin-border bg-admin-bg/60 text-[11px] uppercase tracking-wider text-earth-muted">
                <tr>
                  <th className="px-4 py-3">Post</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border/70">
                {posts.map((post) => (
                  <tr key={post._id} className="hover:bg-admin-bg/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-16 shrink-0 overflow-hidden rounded border border-admin-border bg-cream">
                          <SmartImage
                            src={post.coverImage?.url}
                            alt={tLoc(post.title, lang)}
                            width={180}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-md truncate font-semibold text-earth-deep">{tLoc(post.title, lang)}</p>
                          <p className="max-w-md truncate text-xs text-earth-muted">/blog/{post.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={post.status === 'published' ? 'sage' : 'saffron'}>
                        {post.status === 'published' ? t('admin.dashboard.published') : t('admin.dashboard.drafts')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-earth-muted whitespace-nowrap">
                      {formatDate(post.updatedAt, lang)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {post.status === 'published' && (
                          <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded border border-admin-border p-1.5 text-earth-muted hover:bg-cream hover:text-earth"
                            title="View live"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <Link
                          to={`/admin/blogs/${post._id}/edit`}
                          className="rounded border border-admin-border p-1.5 text-earth hover:bg-cream"
                          title={t('common.edit')}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteId(post._id)}
                          className="rounded border border-admin-border p-1.5 text-terracotta hover:bg-terracotta/10 cursor-pointer"
                          title={t('common.delete')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && (
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            isLoading={query.isFetching}
            onPageChange={setPage}
          />
        )}

        <ConfirmDialog
          open={Boolean(deleteId)}
          onOpenChange={(open) => !open && setDeleteId(null)}
          title={t('common.confirmDelete')}
          description={t('common.irreversible')}
          confirmLabel={t('common.delete')}
          cancelLabel={t('common.cancel')}
          loading={deleteMutation.isPending}
          onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        />
      </div>
    </>
  );
}
