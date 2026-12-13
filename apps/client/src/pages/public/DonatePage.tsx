import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Check, Copy, ExternalLink, Landmark, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { useSiteBootstrap } from '../../hooks/useSiteBootstrap';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { ErrorState } from '../../components/ui/Primitives';
import { DonatePageSkeleton } from '../../components/ui/Skeletons';

function CopyRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(t('common.copied'));
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(t('common.errorTitle'));
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 border-b border-sand/80 py-3.5 last:border-b-0">
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-earth-muted">{label}</dt>
        <dd
          className={`mt-1 break-words text-base font-bold text-earth-deep ${mono ? 'font-mono tracking-wide text-lg' : ''}`}
        >
          {value}
        </dd>
      </div>
      <button
        type="button"
        onClick={() => void handleCopy()}
        aria-label={`${t('common.copy')} ${label}`}
        className="inline-flex shrink-0 items-center gap-1.5 rounded border border-sand bg-ivory px-3 py-1.5 text-xs font-semibold text-earth transition-colors hover:border-saffron hover:bg-saffron-soft/60 cursor-pointer"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-sage-dark" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? t('common.copied') : t('common.copy')}
      </button>
    </div>
  );
}

export function DonatePage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const { data: bootstrap } = useSiteBootstrap();
  const query = useQuery({ queryKey: ['content', 'donation'], queryFn: () => api.getContent('donation') });

  if (query.isLoading) {
    return <DonatePageSkeleton />;
  }
  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <ErrorState onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const donation = query.data;
  const address = bootstrap ? tLoc(bootstrap.contact.address, lang) : t('brand.location');

  return (
    <>
      <PageMeta
        title={`${t('nav.donate')} — ${t('brand.name')}`}
        description={tLoc(donation.intro.body, lang)}
      />

      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">{t('donate.eyebrow')}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-earth-deep sm:text-5xl">
            {tLoc(donation.intro.title, lang)}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-earth-muted">{tLoc(donation.intro.body, lang)}</p>
        </div>
      </section>

      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
          {/* Transparency Assurance Strip */}
          <div className="flex items-start gap-3.5 rounded-md border border-sage/40 bg-sage-soft/55 px-5 py-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sage-dark" />
            <div>
              <h2 className="text-sm font-bold text-earth-deep">{t('donate.noticeTitle')}</h2>
              <p className="mt-0.5 text-sm leading-relaxed text-earth">{t('donate.noticeBody')}</p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left: Official Bank Voucher Card + Instructions */}
            <div className="space-y-6 lg:col-span-7">
              <div className="overflow-hidden rounded-md border border-sand bg-white shadow-soft">
                <div className="flex items-center justify-between border-b border-sand bg-earth px-6 py-4 text-ivory">
                  <div className="flex items-center gap-2.5">
                    <Landmark className="h-5 w-5 text-saffron" />
                    <h2 className="font-display text-xl font-bold text-white">{t('donate.bankDetailsTitle')}</h2>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-saffron-soft">
                    NEFT · IMPS · RTGS
                  </span>
                </div>

                <dl className="px-6 py-2">
                  <CopyRow label={t('donate.bankName')} value={tLoc(donation.bank.bankName, lang)} />
                  <CopyRow label={t('donate.accountName')} value={tLoc(donation.bank.accountName, lang)} />
                  <CopyRow label={t('donate.accountNumber')} value={donation.bank.accountNumber} mono />
                  <CopyRow label={t('donate.ifsc')} value={donation.bank.ifsc} mono />
                  {tLoc(donation.bank.branch, lang) && (
                    <div className="py-3.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-earth-muted">
                        {t('donate.branch')}
                      </dt>
                      <dd className="mt-1 text-base font-semibold text-earth-deep">
                        {tLoc(donation.bank.branch, lang)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Optional Official UPI Block (only if configured in Admin) */}
              {(donation.upi.id || donation.upi.qr?.url) && (
                <div className="rounded-md border border-sand bg-white p-6 shadow-soft">
                  <h2 className="font-display text-xl font-bold text-earth-deep">{t('donate.upiTitle')}</h2>
                  <div className="mt-4 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                    {donation.upi.qr?.url && (
                      <div className="h-44 w-44 shrink-0 rounded border border-sand bg-white p-2">
                        <SmartImage
                          src={donation.upi.qr.url}
                          alt={t('donate.upiTitle')}
                          width={480}
                          fit="contain"
                          className="h-full w-full"
                        />
                      </div>
                    )}
                    {donation.upi.id && (
                      <div className="w-full flex-1">
                        <CopyRow label={t('donate.upiIdLabel')} value={donation.upi.id} mono />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step-by-step Instructions */}
              {donation.instructions.length > 0 && (
                <div className="rounded-md border border-sand bg-white p-6 sm:p-7 shadow-soft">
                  <h2 className="font-display text-xl font-bold text-earth-deep">{t('donate.instructionsTitle')}</h2>
                  <ol className="mt-5 space-y-4">
                    {donation.instructions.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3.5 text-sm leading-relaxed text-earth sm:text-base">
                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-saffron-soft text-xs font-bold text-saffron-dark">
                          {idx + 1}
                        </span>
                        <span>{tLoc(step, lang)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            {/* Right: Original WhatsApp QR + Committee Contacts + Location */}
            <div className="space-y-6 lg:col-span-5">
              {(donation.whatsapp.qr?.url || donation.whatsapp.link) && (
                <div className="rounded-md border border-sand bg-white p-6 text-center shadow-soft">
                  <h2 className="font-display text-xl font-bold text-earth-deep">{t('donate.whatsappTitle')}</h2>
                  {donation.whatsapp.qr?.url && (
                    <div className="mx-auto mt-4 w-56 rounded-md border border-sand bg-white p-3">
                      <SmartImage
                        src={donation.whatsapp.qr.url}
                        alt={tLoc(donation.whatsapp.qr.alt, lang) || t('donate.whatsappTitle')}
                        width={560}
                        fit="contain"
                        priority
                        className="aspect-square w-full"
                      />
                    </div>
                  )}
                  <p className="mt-3.5 text-xs leading-relaxed text-earth-muted">
                    {tLoc(donation.whatsapp.label, lang)}
                  </p>
                  {donation.whatsapp.link && (
                    <a
                      href={donation.whatsapp.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded bg-sage-dark px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-earth-deep"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {t('donate.whatsappButton')}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              <div className="rounded-md border border-sand bg-white p-6 shadow-soft">
                <h2 className="font-display text-lg font-bold text-earth-deep">{t('donate.contactTitle')}</h2>
                <ul className="mt-3 divide-y divide-sand/70">
                  {donation.contacts.map((c, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-3 py-3">
                      <span className="text-sm font-medium text-earth">{tLoc(c.name, lang)}</span>
                      <a
                        href={`tel:${c.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-saffron-dark hover:text-earth-deep"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {c.phone}
                      </a>
                    </li>
                  ))}
                </ul>
                {bootstrap?.contact.email && (
                  <p className="mt-3 border-t border-sand pt-3 text-xs text-earth-muted break-all">
                    Email:{' '}
                    <a href={`mailto:${bootstrap.contact.email}`} className="font-medium underline">
                      {bootstrap.contact.email}
                    </a>
                  </p>
                )}
              </div>

              <div className="rounded-md border border-sand bg-white p-6 shadow-soft">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-saffron-dark" />
                  <h2 className="font-display text-base font-bold text-earth-deep">{t('donate.locationTitle')}</h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-earth-muted">{address}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
