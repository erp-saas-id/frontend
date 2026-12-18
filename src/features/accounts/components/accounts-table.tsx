'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { SelectInput } from '@/components/ui/input';
import { useSessionQuery } from '@/features/auth/hooks';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useAccountsQuery, useDeleteAccountMutation } from '../hooks';
import { ACCOUNT_TYPE_LABELS } from '../schemas';
import type { AccountItem, AccountType } from '../types';
import { buildAccountColumns } from './account-columns';
import { AccountFormDialog } from './account-form-dialog';

export function AccountsTable() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<AccountType | ''>('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'true' | 'false'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AccountItem | null>(null);
  const [deleting, setDeleting] = useState<AccountItem | null>(null);

  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];

  const canView = hasAllPermissions(perms, ['accounting:account:view']);
  const canCreate = hasAllPermissions(perms, ['accounting:account:create']);
  const canUpdate = hasAllPermissions(perms, ['accounting:account:update']);
  const canDelete = hasAllPermissions(perms, ['accounting:account:delete']);

  const accountsQuery = useAccountsQuery(
    {
      page,
      limit: 20,
      accountType: typeFilter || undefined,
      isActive: activeFilter === 'all' ? undefined : activeFilter === 'true',
    },
    canView,
  );
  const deleteMutation = useDeleteAccountMutation();

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin{' '}
        <span className="font-mono-code">accounting:account:view</span>.
      </Alert>
    );
  }

  const handleDelete = () => {
    if (!deleting) return;
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => {
        notify({ title: `Akun ${deleting.code} dihapus`, tone: 'success' });
        setDeleting(null);
      },
    });
  };

  const columns = buildAccountColumns({
    canUpdate,
    canDelete,
    onEdit: (item) => {
      setEditing(item);
      setFormOpen(true);
    },
    onDelete: (item) => {
      deleteMutation.reset();
      setDeleting(item);
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <SelectInput
            aria-label="Filter tipe akun"
            className="w-44"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as AccountType | '');
              setPage(1);
            }}
          >
            <option value="">Semua Tipe Akun</option>
            {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((key) => (
              <option key={key} value={key}>
                {ACCOUNT_TYPE_LABELS[key]}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            aria-label="Filter status akun"
            className="w-36"
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value as 'all' | 'true' | 'false');
              setPage(1);
            }}
          >
            <option value="all">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </SelectInput>
        </div>

        {canCreate ? (
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Akun
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={accountsQuery.data?.items ?? []}
        meta={accountsQuery.data?.meta}
        onPageChange={setPage}
        isLoading={accountsQuery.isLoading}
        emptyTitle="Belum ada akun COA"
      />

      <AccountFormDialog open={formOpen} onOpenChange={setFormOpen} editingAccount={editing} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) {
            deleteMutation.reset();
            setDeleting(null);
          }
        }}
        title={`Hapus akun ${deleting?.code ?? ''}?`}
        description="Penghapusan akun yang sudah dipakai dalam baris jurnal ditolak oleh sistem."
        confirmLabel="Hapus Akun"
        isDanger
        isPending={deleteMutation.isPending}
        errorMessage={deleteMutation.error ? getApiErrorMessage(deleteMutation.error) : null}
        onConfirm={handleDelete}
      />
    </div>
  );
}
