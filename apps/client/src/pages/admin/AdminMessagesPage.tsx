import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { ContactMessageDTO } from '@jeevdaya/shared';
import { Check, Mail, MailOpen, Phone, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { clsx } from 'clsx';
import { api } from '../../services/api';
import { useCurrentLang } from '../../i18n';
import { formatDate } from '../../utils/format';
import { PageMeta } from '../../components/ui/PageMeta';
import { Button } from '../../components/ui/Button';
import { Badge, EmptyState, ErrorState, Pagination } from '../../components/ui/Primitives';
import { TableSkeleton } from '../../components/ui/Skeletons';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';

export function AdminMessagesPage() {
  const { t } = useTranslation();
  const lang = useCurrentLang();
  const qc = useQueryClient();

  const [page, setPage] = useState(1);
  const [filterRead, setFilterRead] = useState<string>('');
  const [selected, setSelected] = useState<ContactMessageDTO | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin', 'messages', page, filterRead],
    queryFn: () => api.listMessages({ page, limit: 15, read: filterRead || undefined }),
    placeholderData: keepPreviousData,
  });

  const readMutation = useMutation({
    mutationFn: ({ id, read }: { id: string; read: boolean }) => {
      setBusyRowId(id);
      return api.markMessageRead(id, read);
    },
    onSuccess: (updated) => {
      if (selected && selected._id === updated._id) setSelected(updated);
      void qc.invalidateQueries({ queryKey: ['admin', 'messages'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Update failed'),
    onSettled: () => setBusyRowId(null),
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteMessage,
    onSuccess: () => {
      toast.success(t('admin.deleted'));
      setDeleteId(null);
      setSelected(null);
      void qc.invalidateQueries({ queryKey: ['admin', 'messages'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : 'Delete failed'),
  });

  const openMessage = (msg: ContactMessageDTO) => {
    setSelected(msg);
    if (!msg.read) {
      readMutation.mutate({ id: msg._id, read: true });
    }
  };

  const items = query.data?.data ?? [];
  const meta = query.data?.meta;

  return (
    <>
      <PageMeta title={`${t('admin.nav.messages')} — ${t('admin.title')}`} />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-admin-border pb-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-earth-deep sm:text-3xl">{t('admin.nav.messages')}</h1>
            <p className="mt-0.5 text-xs text-earth-muted">{meta?.total ?? items.length} total inquiries</p>
          </div>
          <select
            value={filterRead}
            onChange={(e) => {
              setFilterRead(e.target.value);
              setPage(1);
            }}
            className="rounded border border-admin-border bg-white px-3 py-2 text-sm text-earth"
          >
            <option value="">{t('common.all')}</option>
            <option value="false">Unread Only</option>
            <option value="true">Read Only</option>
          </select>
        </div>

        {query.isLoading ? (
          <TableSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState title={t('common.noResults')} />
        ) : (
          <div
            className={clsx(
              'divide-y divide-admin-border rounded-md border border-admin-border bg-white transition-opacity duration-200',
              query.isFetching && 'opacity-65',
            )}
          >
            {items.map((msg) => (
              <div
                key={msg._id}
                className={clsx(
                  'flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between',
                  msg.read ? 'bg-white' : 'bg-saffron-soft/25',
                )}
              >
                <button
                  type="button"
                  onClick={() => openMessage(msg)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-sm ${msg.read ? 'font-medium text-earth' : 'font-bold text-earth-deep'}`}>
                      {msg.name}
                    </span>
                    <Badge tone={msg.read ? 'neutral' : 'saffron'}>
                      {t(`contact.subjects.${msg.subject}`)}
                    </Badge>
                    <span className="text-xs text-earth-muted">{formatDate(msg.createdAt, lang)}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-earth-muted">{msg.message}</p>
                </button>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={busyRowId === msg._id}
                    disabled={busyRowId === msg._id}
                    onClick={() => readMutation.mutate({ id: msg._id, read: !msg.read })}
                  >
                    {msg.read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                    {msg.read ? 'Mark Unread' : 'Mark Read'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(msg._id)}
                    className="rounded border border-admin-border p-2 text-terracotta hover:bg-terracotta/10 cursor-pointer"
                    title={t('common.delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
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

        <Modal
          open={Boolean(selected)}
          onOpenChange={(open) => !open && setSelected(null)}
          title={selected?.name ?? ''}
          description={selected ? `${t(`contact.subjects.${selected.subject}`)} · ${formatDate(selected.createdAt, lang)}` : ''}
        >
          {selected && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4 rounded border border-admin-border bg-admin-bg/60 p-3 text-sm">
                {selected.phone && (
                  <a
                    href={`tel:${selected.phone}`}
                    className="inline-flex items-center gap-1.5 font-medium text-earth hover:text-saffron-dark"
                  >
                    <Phone className="h-4 w-4 text-saffron-dark" /> {selected.phone}
                  </a>
                )}
                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    className="inline-flex items-center gap-1.5 font-medium text-earth hover:text-saffron-dark"
                  >
                    <Mail className="h-4 w-4 text-saffron-dark" /> {selected.email}
                  </a>
                )}
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-earth">{selected.message}</p>
              <div className="flex justify-between pt-2">
                <Button variant="danger" size="sm" onClick={() => setDeleteId(selected._id)}>
                  <Trash2 className="h-4 w-4" /> {t('common.delete')}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                  <Check className="h-4 w-4" /> Done
                </Button>
              </div>
            </div>
          )}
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
