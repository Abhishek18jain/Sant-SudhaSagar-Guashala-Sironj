import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  ChevronRight,
  ExternalLink,
  FileEdit,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '../contexts/AuthContext';
import { LanguageToggle } from '../components/ui/LanguageToggle';

const ADMIN_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/admin', key: 'admin.nav.dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Publishing',
    items: [
      { to: '/admin/blogs', key: 'admin.nav.blogs', icon: NotebookPen },
      { to: '/admin/gallery', key: 'admin.nav.gallery', icon: Images },
      { to: '/admin/content', key: 'admin.nav.content', icon: FileEdit },
    ],
  },
  {
    label: 'Organization',
    items: [
      { to: '/admin/team', key: 'admin.nav.team', icon: Users },
      { to: '/admin/messages', key: 'admin.nav.messages', icon: Inbox },
    ],
  },
  {
    label: 'System',
    items: [{ to: '/admin/settings', key: 'admin.nav.settings', icon: Settings }],
  },
] as const;

export function AdminLayout() {
  const { t } = useTranslation();
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const activeLabel = (() => {
    for (const g of ADMIN_GROUPS) {
      for (const item of g.items) {
        if ('end' in item && item.end && pathname === item.to) return t(item.key);
        if (!('end' in item) && pathname.startsWith(item.to)) return t(item.key);
      }
    }
    return t('admin.nav.dashboard');
  })();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-admin-sidebar text-ivory/90 border-r border-white/10">
      {/* CMS Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/admin" className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-ivory p-0.5">
            <img src="/media/legacy/logo.png" alt="" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-white">{t('admin.title')}</p>
            <p className="truncate text-[11px] text-ivory/55">{t('admin.subtitle')}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded p-1 text-ivory/65 hover:bg-white/10 lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Admin Navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {ADMIN_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory/40">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={'end' in item ? item.end : false}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      clsx(
                        'relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-white/10 text-white before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:rounded-r before:bg-saffron'
                          : 'text-ivory/70 hover:bg-white/5 hover:text-white',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {t(item.key)}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Signed-in Operator Footer */}
      <div className="border-t border-white/10 p-4 space-y-2.5">
        <div className="flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-saffron/20 text-xs font-bold text-saffron-soft uppercase">
            {(admin?.displayName || admin?.username || 'A').slice(0, 1)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">{admin?.displayName}</p>
            <p className="truncate text-[11px] text-ivory/50">{admin?.username}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-2 rounded-md border border-white/10 px-3 py-2 text-xs font-medium text-ivory/80 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          {t('admin.signOut')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-admin-bg text-earth">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Dismiss sidebar"
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-admin-border bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded border border-admin-border p-1.5 text-earth hover:bg-admin-bg lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1.5 text-xs text-earth-muted truncate">
              <span className="hidden sm:inline font-medium">{t('admin.title')}</span>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5" />
              <span className="font-semibold text-earth-deep truncate">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle />
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded border border-admin-border bg-admin-bg px-3 py-1.5 text-xs font-semibold text-earth hover:bg-cream transition-colors"
            >
              {t('admin.viewWebsite')}
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
