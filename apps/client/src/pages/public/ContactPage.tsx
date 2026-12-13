import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  CONTACT_SUBJECTS,
  contactInputSchema,
  type ContactInput,
  type ContactSubject,
} from '@jeevdaya/shared';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { useSiteBootstrap } from '../../hooks/useSiteBootstrap';
import { useCurrentLang } from '../../i18n';
import { tLoc, translateValidation } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Fields';

export function ContactPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const [searchParams] = useSearchParams();
  const { data: bootstrap } = useSiteBootstrap();
  const [submitted, setSubmitted] = useState(false);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const initialSubject = searchParams.get('subject');
  const defaultSubject: ContactSubject =
    initialSubject && (CONTACT_SUBJECTS as readonly string[]).includes(initialSubject)
      ? (initialSubject as ContactSubject)
      : 'general';

  const form = useForm<ContactInput>({
    resolver: zodResolver(contactInputSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      subject: defaultSubject,
      message: '',
      website: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (values: ContactInput) =>
      api.submitContact({ ...values, startedAt: startedAtRef.current }),
    onSuccess: () => {
      setSubmitted(true);
      form.reset({ name: '', phone: '', email: '', subject: 'general', message: '', website: '' });
      toast.success(t('contact.successTitle'));
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t('common.errorTitle'));
    },
  });

  const contact = bootstrap?.contact;

  return (
    <>
      <PageMeta title={`${t('contact.title')} — ${t('brand.name')}`} description={t('contact.subtitle')} />

      <section className="border-b border-sand bg-cream/80 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron-dark">{t('contact.eyebrow')}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-earth-deep sm:text-5xl">
            {t('contact.title')}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-earth-muted">{t('contact.subtitle')}</p>
        </div>
      </section>

      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-md border border-sand bg-white p-6 sm:p-9 shadow-soft">
              <h2 className="font-display text-2xl font-bold text-earth-deep">{t('contact.formTitle')}</h2>
              <p className="mt-1 text-sm text-earth-muted">{t('contact.subtitle')}</p>

              {submitted ? (
                <div className="mt-6 rounded-md border border-sage/40 bg-sage-soft/50 p-7 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-sage-dark" />
                  <h3 className="mt-3 font-display text-2xl text-earth-deep">{t('contact.successTitle')}</h3>
                  <p className="mt-2 text-sm text-earth-muted">{t('contact.successBody')}</p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-5"
                    onClick={() => {
                      startedAtRef.current = Date.now();
                      setSubmitted(false);
                    }}
                  >
                    {t('contact.sendAnother')}
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
                  noValidate
                  className="mt-6 space-y-5"
                >
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input id="website" tabIndex={-1} autoComplete="off" {...form.register('website')} />
                  </div>

                  <Input
                    label={t('contact.name')}
                    placeholder={t('contact.namePlaceholder')}
                    error={translateValidation(form.formState.errors.name?.message, t)}
                    {...form.register('name')}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label={t('contact.phone')}
                      placeholder={t('contact.phonePlaceholder')}
                      type="tel"
                      error={translateValidation(form.formState.errors.phone?.message, t)}
                      {...form.register('phone')}
                    />
                    <Input
                      label={t('contact.email')}
                      placeholder={t('contact.emailPlaceholder')}
                      type="email"
                      error={translateValidation(form.formState.errors.email?.message, t)}
                      {...form.register('email')}
                    />
                  </div>

                  <Select
                    label={t('contact.subject')}
                    error={translateValidation(form.formState.errors.subject?.message, t)}
                    {...form.register('subject')}
                  >
                    {CONTACT_SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {t(`contact.subjects.${subj}`)}
                      </option>
                    ))}
                  </Select>

                  <Textarea
                    label={t('contact.message')}
                    placeholder={t('contact.messagePlaceholder')}
                    rows={5}
                    error={translateValidation(form.formState.errors.message?.message, t)}
                    {...form.register('message')}
                  />

                  <Button type="submit" size="lg" loading={mutation.isPending}>
                    <Send className="h-4 w-4" />
                    {mutation.isPending ? t('contact.submitting') : t('contact.submit')}
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Direct Institutional Details + Sanctuary Gate Photo */}
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-md border border-sand bg-white shadow-soft">
              <SmartImage
                src="/media/legacy/gaushala/sanctuary-gate.jpg"
                alt={t('brand.name')}
                width={900}
                className="aspect-[16/9] w-full"
              />
              <div className="p-6 space-y-5">
                <h2 className="font-display text-xl font-bold text-earth-deep">{t('contact.directDetails')}</h2>

                {contact && (
                  <>
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-saffron-dark" />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                          {t('home.addressLabel')}
                        </p>
                        <p className="mt-0.5 text-sm leading-relaxed text-earth">{tLoc(contact.address, lang)}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-5 w-5 shrink-0 text-saffron-dark" />
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                          {t('home.phoneLabel')}
                        </p>
                        {contact.phones.map((p, idx) => (
                          <p key={idx} className="text-sm text-earth">
                            <span className="text-earth-muted">{tLoc(p.label, lang)}: </span>
                            <a
                              href={`tel:${p.number.replace(/\s+/g, '')}`}
                              className="font-semibold hover:text-saffron-dark"
                            >
                              {p.number}
                            </a>
                          </p>
                        ))}
                      </div>
                    </div>

                    {contact.email && (
                      <div className="flex items-start gap-3">
                        <Mail className="mt-0.5 h-5 w-5 shrink-0 text-saffron-dark" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                            {t('home.emailLabel')}
                          </p>
                          <a
                            href={`mailto:${contact.email}`}
                            className="mt-0.5 block break-words [overflow-wrap:anywhere] text-[13px] font-medium text-earth hover:text-saffron-dark sm:text-sm"
                          >
                            {contact.email}
                          </a>
                        </div>
                      </div>
                    )}

                    {tLoc(contact.hours, lang) && (
                      <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-saffron-dark" />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-earth-muted">
                            {t('home.visitHours')}
                          </p>
                          <p className="mt-0.5 text-sm text-earth">{tLoc(contact.hours, lang)}</p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {contact?.mapEmbedUrl && (
              <div className="overflow-hidden rounded-md border border-sand bg-white shadow-soft">
                <iframe
                  title={t('brand.name')}
                  src={contact.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full border-0"
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
