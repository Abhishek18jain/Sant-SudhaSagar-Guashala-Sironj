import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { loginSchema, type LoginInput } from '@jeevdaya/shared';
import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { ApiClientError } from '../../services/api';
import { translateValidation } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Fields';
import { LanguageToggle } from '../../components/ui/LanguageToggle';

export function AdminLoginPage() {
  const { t } = useTranslation();
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin';
  const [authError, setAuthError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  if (admin) {
    return <Navigate to={from} replace />;
  }

  const onSubmit = async (values: LoginInput) => {
    setAuthError(null);
    try {
      await login(values);
      toast.success(t('admin.signIn'));
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err instanceof ApiClientError && err.status === 401
          ? t('admin.invalidCredentials')
          : err instanceof Error
            ? err.message
            : t('admin.loginFailed');
      setAuthError(msg);
    }
  };

  const isBusy = form.formState.isSubmitting;

  return (
    <>
      <PageMeta title={`${t('admin.loginTitle')} — ${t('brand.name')}`} />
      <div className="grid min-h-screen bg-admin-bg lg:grid-cols-12">
        {/* Left Institutional Brand Panel (Desktop) — Respectful uncropped hero banner */}
        <div className="hidden flex-col justify-between bg-admin-sidebar p-10 text-ivory lg:col-span-5 lg:flex">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 rounded-full bg-ivory p-1">
              <SmartImage src="/media/legacy/logo.png" alt={t('brand.name')} fit="contain" priority className="h-full w-full" />
            </div>
            <div>
              <p className="font-display text-base font-bold text-white">{t('brand.name')}</p>
              <p className="text-xs text-ivory/70">{t('brand.subtitle')}</p>
            </div>
          </div>

          <div className="my-8 overflow-hidden rounded-md border border-saffron/35 bg-white/5 p-2 shadow-card">
            <SmartImage
              src="/media/legacy/hero-banner.jpg"
              alt={t('brand.name')}
              width={900}
              fit="contain"
              priority
              className="aspect-[1280/851] w-full rounded-[3px] bg-[#F7E59D]"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-saffron">{t('admin.title')}</p>
            <h2 className="font-display text-2xl font-bold leading-snug text-white">{t('admin.subtitle')}</h2>
            <p className="text-sm leading-relaxed text-ivory/70">{t('admin.loginSubtitle')}</p>
          </div>
        </div>

        {/* Right Sign-in Form */}
        <div className="flex flex-col items-center justify-center px-4 py-12 lg:col-span-7">
          <div className="w-full max-w-md rounded-md border border-admin-border bg-white p-7 shadow-soft sm:p-9">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 lg:hidden">
                <SmartImage src="/media/legacy/logo.png" alt={t('brand.name')} fit="contain" priority className="h-10 w-10" />
                <span className="font-display text-sm font-bold text-earth-deep">{t('admin.title')}</span>
              </div>
              <span className="hidden text-xs font-semibold uppercase tracking-wider text-earth-muted lg:inline">
                CMS Access
              </span>
              <LanguageToggle />
            </div>

            <h1 className="mt-6 font-display text-2xl font-bold text-earth-deep">{t('admin.loginTitle')}</h1>
            <p className="mt-1 text-sm text-earth-muted">{t('admin.loginSubtitle')}</p>

            {authError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded border border-terracotta/30 bg-terracotta/10 px-3.5 py-2.5 text-xs font-medium text-terracotta"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
              <Input
                label={t('admin.username')}
                autoComplete="username"
                disabled={isBusy}
                error={translateValidation(form.formState.errors.username?.message, t)}
                {...form.register('username')}
              />
              <Input
                label={t('admin.password')}
                type="password"
                autoComplete="current-password"
                disabled={isBusy}
                error={translateValidation(form.formState.errors.password?.message, t)}
                {...form.register('password')}
              />
              <Button type="submit" className="w-full" size="lg" loading={isBusy} disabled={isBusy}>
                <Lock className="h-4 w-4" />
                {isBusy ? t('admin.signingIn') : t('admin.signIn')}
              </Button>
            </form>

            <div className="mt-6 border-t border-admin-border pt-4 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-earth-muted hover:text-saffron-dark"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t('admin.viewWebsite')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
