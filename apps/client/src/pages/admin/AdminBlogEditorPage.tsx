import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { emptyLoc, postInputSchema, type MediaAsset, type PostInput, type PostStatus } from '@jeevdaya/shared';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { PageMeta } from '../../components/ui/PageMeta';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Fields';
import { BilingualField } from '../../components/ui/BilingualField';
import { ImageUploader } from '../../components/ui/ImageUploader';
import { RichTextEditor } from '../../components/ui/RichTextEditor';
import { ErrorState } from '../../components/ui/Primitives';
import { ContentEditorSkeleton } from '../../components/ui/Skeletons';

const BLANK_POST: PostInput = {
  title: emptyLoc(),
  slug: '',
  excerpt: emptyLoc(),
  content: emptyLoc(),
  coverImage: null,
  status: 'draft',
  seo: { title: emptyLoc(), description: emptyLoc() },
};

export function AdminBlogEditorPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const query = useQuery({
    queryKey: ['admin', 'blog', id],
    queryFn: () => api.getAdminBlog(id!),
    enabled: isEdit,
  });

  if (isEdit && query.isLoading) {
    return <ContentEditorSkeleton />;
  }
  if (isEdit && query.isError) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }

  const initial: PostInput = query.data
    ? {
        title: query.data.title,
        slug: query.data.slug,
        excerpt: query.data.excerpt,
        content: query.data.content,
        coverImage: query.data.coverImage,
        status: query.data.status,
        seo: query.data.seo ?? { title: emptyLoc(), description: emptyLoc() },
      }
    : BLANK_POST;

  return <BlogEditorInner key={query.data?._id ?? 'new'} id={id} isEdit={isEdit} initial={initial} />;
}

function BlogEditorInner({
  id,
  isEdit,
  initial,
}: {
  id: string | undefined;
  isEdit: boolean;
  initial: PostInput;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [form, setForm] = useState<PostInput>(initial);
  const [contentLang, setContentLang] = useState<'hi' | 'en'>('hi');

  const mutation = useMutation({
    mutationFn: (payload: PostInput) =>
      isEdit ? api.updateBlog(id!, payload) : api.createBlog(payload),
    onSuccess: () => {
      toast.success(t('admin.saved'));
      void qc.invalidateQueries({ queryKey: ['admin', 'blogs'] });
      void qc.invalidateQueries({ queryKey: ['blogs'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
      navigate('/admin/blogs');
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Save failed'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = postInputSchema.safeParse(form);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      toast.error(first ? `${first.path.join('.')}: ${t(`validation.${first.message}`, first.message)}` : 'Validation failed');
      return;
    }
    mutation.mutate(parsed.data);
  };

  return (
    <>
      <PageMeta title={`${isEdit ? t('common.edit') : t('common.create')} Blog — ${t('admin.title')}`} />
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/admin/blogs" className="rounded-md border border-sand bg-white p-2 hover:bg-cream">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="font-display text-2xl text-earth-deep sm:text-3xl">
              {isEdit ? t('common.edit') : t('common.create')} — {t('admin.nav.blogs')}
            </h1>
          </div>
          <Button type="submit" loading={mutation.isPending}>
            <Save className="h-4 w-4" />
            {mutation.isPending ? t('common.saving') : t('common.save')}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Main Editor */}
          <div className="space-y-5 rounded-lg border border-sand bg-white p-6 shadow-soft lg:col-span-8">
            <BilingualField
              label="Blog Title"
              value={form.title}
              onChange={(title) => setForm((f) => ({ ...f, title }))}
            />

            <BilingualField
              label="Short Excerpt (auto-derived if blank)"
              multiline
              rows={2}
              value={form.excerpt}
              onChange={(excerpt) => setForm((f) => ({ ...f, excerpt }))}
            />

            {/* Rich Text Editor with HI/EN tabs */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-earth">Article Content</span>
                <div className="inline-flex rounded-md border border-sand bg-cream text-xs">
                  <button
                    type="button"
                    onClick={() => setContentLang('hi')}
                    className={clsx(
                      'px-3 py-1 font-medium cursor-pointer',
                      contentLang === 'hi' ? 'bg-white text-earth-deep' : 'text-earth-muted',
                    )}
                  >
                    हिन्दी
                  </button>
                  <button
                    type="button"
                    onClick={() => setContentLang('en')}
                    className={clsx(
                      'px-3 py-1 font-medium cursor-pointer border-l border-sand',
                      contentLang === 'en' ? 'bg-white text-earth-deep' : 'text-earth-muted',
                    )}
                  >
                    English
                  </button>
                </div>
              </div>

              <RichTextEditor
                key={contentLang}
                value={form.content[contentLang]}
                onChange={(html) =>
                  setForm((f) => ({ ...f, content: { ...f.content, [contentLang]: html } }))
                }
              />
            </div>
          </div>

          {/* Right Meta Sidebar */}
          <div className="space-y-5 lg:col-span-4">
            <div className="space-y-4 rounded-lg border border-sand bg-white p-5 shadow-soft">
              <Select
                label="Status"
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as PostStatus }))}
              >
                <option value="draft">{t('admin.dashboard.drafts')}</option>
                <option value="published">{t('admin.dashboard.published')}</option>
              </Select>

              <Input
                label="URL Slug (leave blank to auto-generate)"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="e.g. winter-seva-drive"
              />

              <ImageUploader
                label="Featured Cover Image"
                folder="blogs"
                value={form.coverImage}
                onChange={(coverImage: MediaAsset | null) => setForm((f) => ({ ...f, coverImage }))}
              />
            </div>

            <div className="space-y-4 rounded-lg border border-sand bg-white p-5 shadow-soft">
              <h2 className="font-display text-lg text-earth-deep">SEO Metadata</h2>
              <BilingualField
                label="SEO Title"
                value={form.seo.title}
                onChange={(title) => setForm((f) => ({ ...f, seo: { ...f.seo, title } }))}
              />
              <BilingualField
                label="Meta Description"
                multiline
                rows={3}
                value={form.seo.description}
                onChange={(description) => setForm((f) => ({ ...f, seo: { ...f.seo, description } }))}
              />
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
