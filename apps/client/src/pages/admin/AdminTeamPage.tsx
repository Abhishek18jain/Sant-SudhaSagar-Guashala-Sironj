import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { emptyLoc, teamMemberInputSchema, type TeamMemberDTO, type TeamMemberInput } from '@jeevdaya/shared';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { tLoc } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { SmartImage } from '../../components/ui/SmartImage';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Fields';
import { BilingualField } from '../../components/ui/BilingualField';
import { ImageUploader } from '../../components/ui/ImageUploader';
import { Badge, EmptyState, ErrorState } from '../../components/ui/Primitives';
import { TableSkeleton } from '../../components/ui/Skeletons';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';

const BLANK_MEMBER: TeamMemberInput = {
  name: emptyLoc(),
  designation: emptyLoc(),
  photo: null,
  photoPosition: 'center 20%',
  order: 0,
  active: true,
};

export function AdminTeamPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const qc = useQueryClient();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TeamMemberInput>(BLANK_MEMBER);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const query = useQuery({ queryKey: ['admin', 'team'], queryFn: api.listAdminTeam });

  const saveMutation = useMutation({
    mutationFn: (payload: TeamMemberInput) =>
      editingId ? api.updateTeamMember(editingId, payload) : api.createTeamMember(payload),
    onSuccess: () => {
      toast.success(t('admin.saved'));
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ['admin', 'team'] });
      void qc.invalidateQueries({ queryKey: ['team'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Save failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteTeamMember,
    onSuccess: () => {
      toast.success(t('admin.deleted'));
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin', 'team'] });
      void qc.invalidateQueries({ queryKey: ['team'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Delete failed'),
  });

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...BLANK_MEMBER, order: (query.data?.length ?? 0) + 1 });
    setModalOpen(true);
  };

  const openEdit = (m: TeamMemberDTO) => {
    setEditingId(m._id);
    setForm({
      name: m.name,
      designation: m.designation,
      photo: m.photo,
      photoPosition: m.photoPosition || 'center 20%',
      order: m.order,
      active: m.active,
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    const parsed = teamMemberInputSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Validation failed');
      return;
    }
    saveMutation.mutate(parsed.data);
  };

  const filtered = (query.data ?? []).filter((m) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      m.name.hi.toLowerCase().includes(q) ||
      m.name.en.toLowerCase().includes(q) ||
      m.designation.hi.toLowerCase().includes(q) ||
      m.designation.en.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <PageMeta title={`${t('admin.nav.team')} — ${t('admin.title')}`} />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-admin-border pb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">{t('admin.nav.team')}</h1>
            <p className="text-xs text-earth-muted mt-0.5">{query.data?.length ?? 0} total members</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t('common.create')}
          </Button>
        </div>

        <div className="rounded-md border border-admin-border bg-white p-3.5">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-earth-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name or role..."
              className="w-full rounded border border-admin-border bg-admin-bg/50 py-2 pl-9 pr-3 text-sm focus:border-saffron focus:outline-none"
            />
          </div>
        </div>

        {query.isLoading ? (
          <TableSkeleton rows={8} />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState title={t('common.noResults')} />
        ) : (
          <div className="overflow-x-auto rounded-md border border-admin-border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-admin-border bg-admin-bg/60 text-[11px] uppercase tracking-wider text-earth-muted">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-border/70">
                {filtered.map((m) => (
                  <tr key={m._id} className="hover:bg-admin-bg/40">
                    <td className="px-4 py-3 font-mono text-xs text-earth-muted">#{m.order}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-admin-border bg-cream">
                          <SmartImage
                            src={m.photo?.url}
                            alt={tLoc(m.name, lang)}
                            width={180}
                            objectPosition={m.photoPosition || 'center 20%'}
                            className="h-full w-full"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-earth-deep">{m.name.hi || m.name.en}</p>
                          {m.name.en && m.name.hi && (
                            <p className="text-xs text-earth-muted">{m.name.en}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-earth">{tLoc(m.designation, lang)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={m.active ? 'sage' : 'neutral'}>{m.active ? 'Visible' : 'Hidden'}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="rounded border border-admin-border p-1.5 text-earth hover:bg-cream cursor-pointer"
                          title={t('common.edit')}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(m._id)}
                          className="rounded border border-admin-border p-1.5 text-terracotta hover:bg-terracotta/10 cursor-pointer"
                          title={t('common.delete')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title={editingId ? 'Edit Team Member' : 'Add Team Member'}
          size="md"
        >
          <div className="space-y-4">
            <BilingualField
              label="Full Name"
              value={form.name}
              onChange={(name) => setForm((f) => ({ ...f, name }))}
            />
            <BilingualField
              label="Designation / Role"
              value={form.designation}
              onChange={(designation) => setForm((f) => ({ ...f, designation }))}
            />
            <ImageUploader
              label="Profile Photo"
              folder="team"
              value={form.photo}
              objectPosition={form.photoPosition}
              aspectClass="aspect-[4/5] max-w-[240px]"
              onChange={(photo) => setForm((f) => ({ ...f, photo }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Photo Focal Point (CSS object-position)"
                value={form.photoPosition}
                onChange={(e) => setForm((f) => ({ ...f, photoPosition: e.target.value }))}
                hint="e.g. center top, center 20%"
              />
              <Input
                label="Display Order"
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) || 0 }))}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-earth cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                className="h-4 w-4 accent-saffron"
              />
              Visible on Public Team Page
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button loading={saveMutation.isPending} onClick={handleSave}>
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
