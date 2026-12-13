import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  Clock,
  FileEdit,
  Images,
  Inbox,
  NotebookPen,
  Plus,
  Users,
} from 'lucide-react';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { formatDate } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { Badge, ErrorState } from '../../components/ui/Primitives';
import { DashboardSkeleton } from '../../components/ui/Skeletons';

export function DashboardPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const query = useQuery({ queryKey: ['dashboard'], queryFn: api.getDashboard });

  if (query.isLoading) {
    return <DashboardSkeleton />;
  }

  if (query.isError || !query.data) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const { counts, recentActivity } = query.data;

  const stats = [
    {
      label: t('admin.dashboard.totalBlogs'),
      value: counts.posts,
      sub: `${counts.publishedPosts} ${t('admin.dashboard.published')} · ${counts.draftPosts} ${t('admin.dashboard.drafts')}`,
      icon: NotebookPen,
      to: '/admin/blogs',
    },
    {
      label: t('admin.dashboard.galleryImages'),
      value: counts.gallery,
      sub: t('admin.nav.gallery'),
      icon: Images,
      to: '/admin/gallery',
    },
    {
      label: t('admin.dashboard.teamMembers'),
      value: counts.team,
      sub: t('admin.nav.team'),
      icon: Users,
      to: '/admin/team',
    },
    {
      label: t('admin.dashboard.unreadMessages'),
      value: counts.unreadMessages,
      sub: `${counts.messages} total`,
      icon: Inbox,
      to: '/admin/messages',
      highlight: counts.unreadMessages > 0,
    },
  ];

  const quickActions = [
    { label: 'New Blog Post', desc: 'Write a Hindi / English update', to: '/admin/blogs/new', icon: Plus },
    { label: 'Upload Photos', desc: 'Add images to Gallery', to: '/admin/gallery', icon: Images },
    { label: 'Manage Team', desc: 'Add or reorder members', to: '/admin/team', icon: Users },
    { label: 'Edit Site Content', desc: 'Home, About, Seva & Donate', to: '/admin/content', icon: FileEdit },
  ];

  return (
    <>
      <PageMeta title={`${t('admin.nav.dashboard')} — ${t('admin.title')}`} />
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-admin-border pb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">
              {t('admin.nav.dashboard')}
            </h1>
            <p className="mt-0.5 text-sm text-earth-muted">{t('admin.subtitle')}</p>
          </div>
          <Link
            to="/admin/blogs/new"
            className="inline-flex items-center gap-1.5 rounded bg-earth px-4 py-2 text-xs font-semibold text-ivory hover:bg-earth-deep"
          >
            <Plus className="h-3.5 w-3.5" />
            New Post
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.label}
                to={s.to}
                className="group rounded-md border border-admin-border bg-white p-5 transition-colors hover:border-saffron"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                    {s.label}
                  </span>
                  <span className="rounded bg-admin-bg p-1.5 text-earth-muted group-hover:text-saffron-dark">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 font-display text-3xl font-extrabold tabular-nums text-earth-deep">
                  {s.value}
                </p>
                <div className="mt-1.5 flex items-center justify-between text-xs text-earth-muted">
                  <span>{s.sub}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 text-saffron-dark" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Quick Actions */}
          <div className="rounded-md border border-admin-border bg-white p-5 lg:col-span-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-earth-deep">
              {t('admin.dashboard.quickActions')}
            </h2>
            <div className="mt-4 grid gap-2.5">
              {quickActions.map((act) => {
                const Icon = act.icon;
                return (
                  <Link
                    key={act.to}
                    to={act.to}
                    className="flex items-center justify-between gap-3 rounded-md border border-admin-border bg-admin-bg/50 px-4 py-3 transition-colors hover:border-saffron hover:bg-saffron-soft/30"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="h-4 w-4 shrink-0 text-saffron-dark" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-earth-deep">{act.label}</p>
                        <p className="text-xs text-earth-muted truncate">{act.desc}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-earth-muted" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Activity Table */}
          <div className="rounded-md border border-admin-border bg-white p-5 lg:col-span-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-earth-deep">
              {t('admin.dashboard.recentActivity')}
            </h2>
            {recentActivity.length === 0 ? (
              <p className="mt-6 text-sm text-earth-muted">{t('admin.dashboard.noActivity')}</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-admin-border text-[11px] uppercase tracking-wider text-earth-muted">
                    <tr>
                      <th className="pb-2 pr-3">Action</th>
                      <th className="pb-2 pr-3">Item</th>
                      <th className="pb-2 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-admin-border/70">
                    {recentActivity.map((item) => (
                      <tr key={item._id}>
                        <td className="py-2.5 pr-3">
                          <Badge tone={item.action === 'delete' ? 'danger' : item.action === 'create' ? 'sage' : 'saffron'}>
                            {item.action}
                          </Badge>
                        </td>
                        <td className="py-2.5 pr-3 text-earth max-w-[260px] truncate">{item.label}</td>
                        <td className="py-2.5 text-right text-xs text-earth-muted whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(item.createdAt, lang)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
