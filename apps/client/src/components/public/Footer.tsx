import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useSiteBootstrap } from '../../hooks/useSiteBootstrap';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { SmartImage } from '../ui/SmartImage';

export function Footer() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { data: bootstrap } = useSiteBootstrap();

  const brandName = bootstrap ? tLoc(bootstrap.settings.siteName, lang) : t('brand.name');
  const address = bootstrap ? tLoc(bootstrap.contact.address, lang) : t('brand.location');
  const primaryPhone = bootstrap?.contact.phones?.[0]?.number ?? '+91 8827311747';
  const email = bootstrap?.contact.email ?? 'Jinodayjeevdayakendrasironj@gmail.com';
  const social = bootstrap?.social;

  return (
    <footer className="border-t-2 border-saffron/70 bg-earth-deep text-ivory/90">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ivory p-1">
                <SmartImage
                  src="/media/legacy/logo.png"
                  alt={brandName}
                  fit="contain"
                  className="h-full w-full"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold text-white leading-tight">{brandName}</p>
                <p className="text-xs text-ivory/65 mt-0.5">{t('brand.subtitle')}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-ivory/75 max-w-sm">{t('footer.aboutDefault')}</p>

            {social && (
              <div className="flex flex-wrap gap-2 pt-1">
                {social.facebook && (
                  <a
                    href={social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-ivory/20 px-3 py-1.5 text-xs font-medium text-ivory/85 transition-colors hover:border-saffron hover:text-white"
                  >
                    Facebook <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {social.instagram && (
                  <a
                    href={social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-ivory/20 px-3 py-1.5 text-xs font-medium text-ivory/85 transition-colors hover:border-saffron hover:text-white"
                  >
                    Instagram <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {social.whatsappGroup && (
                  <a
                    href={social.whatsappGroup}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-ivory/20 px-3 py-1.5 text-xs font-medium text-ivory/85 transition-colors hover:border-saffron hover:text-white"
                  >
                    WhatsApp <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {social.youtube && (
                  <a
                    href={social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-ivory/20 px-3 py-1.5 text-xs font-medium text-ivory/85 transition-colors hover:border-saffron hover:text-white"
                  >
                    YouTube <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Organization */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron">{t('footer.explore')}</h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li><Link to="/about" className="hover:text-white transition-colors">{t('nav.about')}</Link></li>
              <li><Link to="/mission" className="hover:text-white transition-colors">{t('nav.mission')}</Link></li>
              <li><Link to="/seva" className="hover:text-white transition-colors">{t('nav.seva')}</Link></li>
              <li><Link to="/team" className="hover:text-white transition-colors">{t('nav.team')}</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li><Link to="/gallery" className="hover:text-white transition-colors">{t('nav.gallery')}</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">{t('nav.blog')}</Link></li>
              <li><Link to="/donate" className="hover:text-white transition-colors">{t('nav.donate')}</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">{t('nav.contact')}</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">{t('nav.privacy')}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4 space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron">{t('footer.contact')}</h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                <span className="leading-relaxed">{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-saffron" />
                <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`} className="hover:text-white font-medium">
                  {primaryPhone}
                </a>
              </li>
              {email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-saffron" />
                  <a href={`mailto:${email}`} className="break-all hover:text-white">
                    {email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/60 sm:flex-row">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <Link to="/privacy" className="hover:text-ivory transition-colors">
            {t('nav.privacy')}
          </Link>
        </div>
      </div>
    </footer>
  );
}
