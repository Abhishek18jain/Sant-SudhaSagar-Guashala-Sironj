import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { HeartHandshake, MapPin, Menu, Phone, X } from 'lucide-react';
import { clsx } from 'clsx';
import { LanguageToggle } from '../ui/LanguageToggle';
import { SmartImage } from '../ui/SmartImage';
import { useSiteBootstrap } from '../../hooks/useSiteBootstrap';
import { tLoc } from '../../utils/format';
import { useCurrentLang } from '../../i18n';

const NAV_ITEMS = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/about', key: 'nav.about' },
  { to: '/mission', key: 'nav.mission' },
  { to: '/seva', key: 'nav.seva' },
  { to: '/team', key: 'nav.team' },
  { to: '/gallery', key: 'nav.gallery' },
  { to: '/blog', key: 'nav.blog' },
  { to: '/contact', key: 'nav.contact' },
] as const;

export function Header() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { data: bootstrap } = useSiteBootstrap();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const brandName = bootstrap ? tLoc(bootstrap.settings.siteName, lang) : t('brand.name');
  const primaryPhone = bootstrap?.contact.phones?.[0]?.number ?? '+91 8827311747';
  const shortLocation = t('brand.location');

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-sand">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-earth focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
      >
        {t('nav.skipToContent')}
      </a>

      {/* Quiet institutional utility bar (desktop) */}
      <div className="hidden border-b border-sand/80 bg-cream/90 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-xs text-earth-muted lg:px-8">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-saffron-dark" />
              {shortLocation}
            </span>
            <a
              href={`tel:${primaryPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 font-medium text-earth hover:text-saffron-dark transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-saffron-dark" />
              {primaryPhone}
            </a>
          </div>
          <LanguageToggle />
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 min-w-0 group sm:gap-3">
          <SmartImage
            src="/media/legacy/logo.png"
            alt={brandName}
            fit="contain"
            priority
            className="h-10 w-10 shrink-0 transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12"
          />
          <div className="min-w-0">
            <span className="block truncate font-display text-[0.92rem] font-bold leading-tight text-earth-deep sm:text-lg">
              {brandName}
            </span>
            <span className="block truncate text-[11px] font-medium text-earth-muted">
              {t('brand.subtitle')}
            </span>
          </div>
        </Link>

        {/* Primary Desktop Links */}
        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              className={({ isActive }) =>
                clsx(
                  'relative px-3 py-2 text-[0.9rem] font-medium transition-colors',
                  isActive
                    ? 'text-saffron-dark after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-saffron'
                    : 'text-earth hover:text-saffron-dark',
                )
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <LanguageToggle className="lg:hidden" />

          <Link
            to="/donate"
            className="hidden items-center gap-2 rounded bg-saffron px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-saffron-dark sm:inline-flex"
          >
            <HeartHandshake className="h-4 w-4" />
            {t('nav.donate')}
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded border border-sand bg-white p-2 text-earth hover:bg-cream xl:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-sand bg-ivory px-4 pb-6 pt-3 xl:hidden">
          <nav aria-label="Mobile Navigation" className="divide-y divide-sand/60">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={'end' in item ? item.end : false}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  clsx(
                    'block py-3 text-base font-medium transition-colors',
                    isActive ? 'text-saffron-dark font-semibold' : 'text-earth hover:text-saffron-dark',
                  )
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-3 border-t border-sand pt-4 sm:flex-row sm:items-center sm:justify-between">
            <a
              href={`tel:${primaryPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-earth-muted"
            >
              <Phone className="h-4 w-4 text-saffron-dark" />
              {primaryPhone}
            </a>
            <Link
              to="/donate"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded bg-saffron px-5 py-2.5 text-sm font-semibold text-white hover:bg-saffron-dark"
            >
              <HeartHandshake className="h-4 w-4" />
              {t('nav.donate')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
