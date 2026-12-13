import { useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  emptyLoc,
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryImageDTO,
  type GalleryUpdateInput,
} from '@jeevdaya/shared';
import { ImagePlus, Pencil, Star, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Fields';
import { BilingualField } from '../../components/ui/BilingualField';
import { Badge, EmptyState, ErrorState, Pagination } from '../../components/ui/Primitives';
import { GalleryGridSkeleton } from '../../components/ui/Skeletons';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';

export function AdminGalleryPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [page, setPage] = useState(1);
  const [filterCat, setFilterCat] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadCat, setUploadCat] = useState<GalleryCategory>('shelter');
  const [uploadTitleHi, setUploadTitleHi] = useState('');
  const [uploadTitleEn, setUploadTitleEn] = useState('');
  const [uploadFeatured, setUploadFeatured] = useState(false);

  const [editing, setEditing] = useState<GalleryImageDTO | null>(null);
  const [editForm, setEditForm] = useState<GalleryUpdateInput>({
    title: emptyLoc(),
    description: emptyLoc(),
    category: 'shelter',
    featured: false,
    order: 0,
  });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const previews = useMemo(
    () => files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) })),
    [files],
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const query = useQuery({
    queryKey: ['admin', 'gallery', page, filterCat],
    queryFn: () => api.listGallery({ page, limit: 20, category: filterCat || undefined }),
    placeholderData: keepPreviousData,
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      setUploadProgress(5);
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      fd.append('category', uploadCat);
      fd.append('titleHi', uploadTitleHi);
      fd.append('titleEn', uploadTitleEn);
      fd.append('featured', String(uploadFeatured));
      return api.uploadGallery(fd, (pct) => setUploadProgress(pct));
    },
    onSuccess: (created) => {
      toast.success(`${t('admin.uploaded')} (${created.length})`);
      setFiles([]);
      setUploadTitleHi('');
      setUploadTitleEn('');
      setUploadProgress(0);
      if (fileRef.current) fileRef.current.value = '';
      void qc.invalidateQueries({ queryKey: ['admin', 'gallery'] });
      void qc.invalidateQueries({ queryKey: ['gallery'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => {
      setUploadProgress(0);
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: GalleryUpdateInput }) => api.updateGalleryImage(id, data),
    onSuccess: () => {
      toast.success(t('admin.saved'));
      setEditing(null);
      void qc.invalidateQueries({ queryKey: ['admin', 'gallery'] });
      void qc.invalidateQueries({ queryKey: ['gallery'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Update failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteGalleryImage,
    onSuccess: () => {
      toast.success(t('admin.deleted'));
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin', 'gallery'] });
      void qc.invalidateQueries({ queryKey: ['gallery'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Delete failed'),
  });

  const openEdit = (item: GalleryImageDTO) => {
    setEditing(item);
    setEditForm({
      title: item.title ?? emptyLoc(),
      description: item.description ?? emptyLoc(),
      category: item.category,
      featured: item.featured,
      order: item.order,
    });
  };

  const addSelectedFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const picked = Array.from(incoming).slice(0, 20);
    setFiles(picked);
  };

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <>
      <PageMeta title={`${t('admin.nav.gallery')} — ${t('admin.title')}`} />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-admin-border pb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">{t('admin.nav.gallery')}</h1>
            <p className="mt-0.5 text-xs text-earth-muted">{meta?.total ?? items.length} photographs</p>
          </div>
          <select
            value={filterCat}
            onChange={(e) => {
              setFilterCat(e.target.value);
              setPage(1);
            }}
            className="rounded border border-admin-border bg-white px-3 py-2 text-sm text-earth"
          >
            <option value="">{t('common.all')}</option>
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`gallery.categories.${c}`)}
              </option>
            ))}
          </select>
        </div>

        {/* Drag-and-Drop Multi-Image Uploader with Live Progress Bar */}
        <div className="space-y-5 rounded-md border border-admin-border bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-earth-deep">Upload New Photographs</h2>
            <span className="text-xs text-earth-muted">JPEG, PNG, WebP, AVIF · up to 20 files (10 MB each)</span>
          </div>

          <input
            ref={fileRef}
            type="file"
            multiple
            disabled={uploadMutation.isPending}
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => addSelectedFiles(e.target.files)}
          />

          <button
            type="button"
            disabled={uploadMutation.isPending}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addSelectedFiles(e.dataTransfer.files);
            }}
            className={clsx(
              'flex w-full flex-col items-center justify-center rounded-md border border-dashed px-4 py-6 text-center transition-colors cursor-pointer disabled:opacity-60',
              dragging
                ? 'border-saffron bg-saffron-soft/45'
                : 'border-sand bg-admin-bg/50 hover:border-saffron hover:bg-saffron-soft/30',
            )}
          >
            <ImagePlus className="h-6 w-6 text-earth-muted" />
            <span className="mt-2 text-sm font-semibold text-earth-deep">
              Click or drop gallery photographs here
            </span>
          </button>

          {previews.length > 0 && (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {previews.map((p, idx) => (
                <div
                  key={p.url}
                  className="relative aspect-square overflow-hidden rounded border border-admin-border bg-cream"
                >
                  <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                  {!uploadMutation.isPending && (
                    <button
                      type="button"
                      aria-label="Remove file"
                      onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute right-1 top-1 rounded-full bg-earth-deep/80 p-0.5 text-white hover:bg-terracotta cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {uploadMutation.isPending && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-earth">
                <span>Uploading {files.length} image(s)...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-cream"
                role="progressbar"
                aria-valuenow={uploadProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-saffron transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label="Category"
              value={uploadCat}
              disabled={uploadMutation.isPending}
              onChange={(e) => setUploadCat(e.target.value as GalleryCategory)}
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`gallery.categories.${c}`)}
                </option>
              ))}
            </Select>
            <Input
              label="Caption (हिन्दी, optional)"
              value={uploadTitleHi}
              disabled={uploadMutation.isPending}
              onChange={(e) => setUploadTitleHi(e.target.value)}
            />
            <Input
              label="Caption (English, optional)"
              value={uploadTitleEn}
              disabled={uploadMutation.isPending}
              onChange={(e) => setUploadTitleEn(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-admin-border pt-4">
            <label className="inline-flex items-center gap-2 text-sm text-earth cursor-pointer">
              <input
                type="checkbox"
                checked={uploadFeatured}
                disabled={uploadMutation.isPending}
                onChange={(e) => setUploadFeatured(e.target.checked)}
                className="h-4 w-4 accent-saffron"
              />
              Feature on Home gallery mosaic
            </label>
            <Button
              type="button"
              disabled={files.length === 0 || uploadMutation.isPending}
              loading={uploadMutation.isPending}
              onClick={() => uploadMutation.mutate()}
            >
              <Upload className="h-4 w-4" />
              {uploadMutation.isPending
                ? `Uploading ${uploadProgress}%`
                : `Upload ${files.length > 0 ? `(${files.length})` : ''}`}
            </Button>
          </div>
        </div>

        {/* Gallery Grid */}
        {query.isLoading ? (
          <GalleryGridSkeleton count={8} />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState title={t('common.noResults')} />
        ) : (
          <div
            className={clsx(
              'grid gap-4 transition-opacity duration-200 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
              query.isFetching && 'opacity-65',
            )}
          >
            {items.map((item) => (
              <div key={item._id} className="overflow-hidden rounded-md border border-admin-border bg-white">
                <div className="relative aspect-[4/3] bg-cream">
                  <SmartImage
                    src={item.image.url}
                    alt={tLoc(item.title, lang) || 'Gaushala photo'}
                    width={600}
                    className="h-full w-full"
                  />
                  {item.featured && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-saffron px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      <Star className="h-3 w-3" /> Home
                    </span>
                  )}
                </div>
                <div className="space-y-2 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge>{t(`gallery.categories.${item.category}`)}</Badge>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded border border-admin-border p-1 text-earth hover:bg-cream cursor-pointer"
                        title={t('common.edit')}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(item._id)}
                        className="rounded border border-admin-border p-1 text-terracotta hover:bg-terracotta/10 cursor-pointer"
                        title={t('common.delete')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="truncate text-xs font-semibold text-earth-deep">{tLoc(item.title, lang) || '—'}</p>
                </div>
              </div>
            ))}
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

        <Modal open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)} title="Edit Photo Details">
          <div className="space-y-4">
            <BilingualField
              label="Title"
              value={editForm.title}
              onChange={(title) => setEditForm((f) => ({ ...f, title }))}
            />
            <BilingualField
              label="Description"
              multiline
              rows={2}
              value={editForm.description}
              onChange={(description) => setEditForm((f) => ({ ...f, description }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Category"
                value={editForm.category}
                onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value as GalleryCategory }))}
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`gallery.categories.${c}`)}
                  </option>
                ))}
              </Select>
              <Input
                label="Display Order"
                type="number"
                value={editForm.order}
                onChange={(e) => setEditForm((f) => ({ ...f, order: Number(e.target.value) || 0 }))}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-earth cursor-pointer">
              <input
                type="checkbox"
                checked={editForm.featured}
                onChange={(e) => setEditForm((f) => ({ ...f, featured: e.target.checked }))}
                className="h-4 w-4 accent-saffron"
              />
              Featured on Home Page
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" disabled={updateMutation.isPending} onClick={() => setEditing(null)}>
                {t('common.cancel')}
              </Button>
              <Button
                loading={updateMutation.isPending}
                onClick={() => editing && updateMutation.mutate({ id: editing._id, data: editForm })}
              >
                {t('common.save')}
              </Button>
            </div>
          </div>
        </Modal>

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
