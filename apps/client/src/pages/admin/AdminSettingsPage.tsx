import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  changePasswordSchema,
  profileSchema,
  settingsSchema,
  type ChangePasswordInput,
  type Lang,
  type ProfileInput,
  type SiteSettings,
} from '@jeevdaya/shared';
import { KeyRound, Save, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { translateValidation } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Fields';
import { BilingualField } from '../../components/ui/BilingualField';
import { ImageUploader } from '../../components/ui/ImageUploader';
import { ErrorState } from '../../components/ui/Primitives';
import { ContentEditorSkeleton } from '../../components/ui/Skeletons';

function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [siteForm, setSiteForm] = useState<SiteSettings>(() => structuredClone(initial));

  const saveSettings = useMutation({
    mutationFn: (payload: SiteSettings) => api.updateSettings(payload),
    onSuccess: () => {
      toast.success(t('admin.saved'));
      void qc.invalidateQueries({ queryKey: ['admin', 'settings'] });
      void qc.invalidateQueries({ queryKey: ['site', 'bootstrap'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Save failed'),
  });

  const handleSaveSite = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = settingsSchema.safeParse(siteForm);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Validation failed');
      return;
    }
    saveSettings.mutate(parsed.data);
  };

  return (
    <form onSubmit={handleSaveSite} className="space-y-5 rounded-lg border border-sand bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-earth-deep">Website Metadata & Language</h2>
        <Button type="submit" loading={saveSettings.isPending}>
          <Save className="h-4 w-4" /> {t('common.save')}
        </Button>
      </div>
      <BilingualField
        label="Site Name"
        value={siteForm.siteName}
        onChange={(siteName) => setSiteForm((s) => ({ ...s, siteName }))}
      />
      <BilingualField
        label="Tagline"
        value={siteForm.tagline}
        onChange={(tagline) => setSiteForm((s) => ({ ...s, tagline }))}
      />
      <BilingualField
        label="Default SEO Meta Description"
        multiline
        rows={2}
        value={siteForm.metaDescription}
        onChange={(metaDescription) => setSiteForm((s) => ({ ...s, metaDescription }))}
      />
      <Select
        label="Default Website Language"
        value={siteForm.defaultLanguage}
        onChange={(e) => setSiteForm((s) => ({ ...s, defaultLanguage: e.target.value as Lang }))}
      >
        <option value="hi">हिन्दी (Hindi — Default)</option>
        <option value="en">English</option>
      </Select>
      <ImageUploader
        label="Default Social Share (Open Graph) Image"
        folder="content"
        value={siteForm.ogImage}
        onChange={(ogImage) => setSiteForm((s) => ({ ...s, ogImage }))}
      />
    </form>
  );
}

export function AdminSettingsPage() {
  const { t } = useTranslation();
  const { admin, refresh } = useAuth();

  // 1. Site Settings
  const settingsQuery = useQuery({ queryKey: ['admin', 'settings'], queryFn: api.getSettings });

  // 2. Admin Profile
  const profileForm = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    values: {
      displayName: admin?.displayName ?? '',
      email: admin?.email ?? '',
    },
  });

  const saveProfile = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: async () => {
      await refresh();
      toast.success(t('admin.saved'));
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Profile update failed'),
  });

  // 3. Change Password
  const pwdForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const savePassword = useMutation({
    mutationFn: api.changePassword,
    onSuccess: () => {
      pwdForm.reset();
      toast.success(t('admin.saved'));
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Password change failed'),
  });

  return (
    <>
      <PageMeta title={`${t('admin.nav.settings')} — ${t('admin.title')}`} />
      <div className="space-y-8">
        <div className="border-b border-admin-border pb-4">
          <h1 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">{t('admin.nav.settings')}</h1>
        </div>

        {/* Website Metadata & Language */}
        {settingsQuery.isLoading ? (
          <ContentEditorSkeleton />
        ) : settingsQuery.isError || !settingsQuery.data ? (
          <ErrorState onRetry={() => void settingsQuery.refetch()} />
        ) : (
          <SiteSettingsForm key={settingsQuery.dataUpdatedAt} initial={settingsQuery.data} />
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Admin Profile */}
          <form
            onSubmit={profileForm.handleSubmit((v) => saveProfile.mutate(v))}
            className="space-y-4 rounded-lg border border-sand bg-white p-6 shadow-soft"
          >
            <h2 className="font-display text-xl text-earth-deep">Admin Profile</h2>
            <Input label="Username" value={admin?.username ?? ''} disabled />
            <Input
              label="Display Name"
              error={translateValidation(profileForm.formState.errors.displayName?.message, t)}
              {...profileForm.register('displayName')}
            />
            <Input
              label="Email"
              type="email"
              error={translateValidation(profileForm.formState.errors.email?.message, t)}
              {...profileForm.register('email')}
            />
            <Button type="submit" loading={saveProfile.isPending}>
              <UserCheck className="h-4 w-4" /> Save Profile
            </Button>
          </form>

          {/* Change Password */}
          <form
            onSubmit={pwdForm.handleSubmit((v) => savePassword.mutate(v))}
            className="space-y-4 rounded-lg border border-sand bg-white p-6 shadow-soft"
          >
            <h2 className="font-display text-xl text-earth-deep">Change Password</h2>
            <Input
              label="Current Password"
              type="password"
              autoComplete="current-password"
              error={translateValidation(pwdForm.formState.errors.currentPassword?.message, t)}
              {...pwdForm.register('currentPassword')}
            />
            <Input
              label="New Password (min 12 chars, letters + numbers)"
              type="password"
              autoComplete="new-password"
              error={translateValidation(pwdForm.formState.errors.newPassword?.message, t)}
              {...pwdForm.register('newPassword')}
            />
            <Input
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              error={translateValidation(pwdForm.formState.errors.confirmPassword?.message, t)}
              {...pwdForm.register('confirmPassword')}
            />
            <Button type="submit" variant="secondary" loading={savePassword.isPending}>
              <KeyRound className="h-4 w-4" /> Update Password
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}
