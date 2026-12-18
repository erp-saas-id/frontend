'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, Shield, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSessionQuery } from '@/features/auth/hooks';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { formatTanggal } from '@/lib/format/date';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useDeleteRoleMutation, useRolesQuery } from '../hooks';
import type { RoleSummary } from '../types';
import { RoleFormDialog } from './role-form-dialog';

export function RolesTable() {
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleSummary | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleSummary | null>(null);

  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const permissions = me?.permissions ?? [];

  const canView = hasAllPermissions(permissions, ['rbac:role:view']);
  const canCreate = hasAllPermissions(permissions, ['rbac:role:create']);
  const canUpdate = hasAllPermissions(permissions, ['rbac:role:update']);
  const canDelete = hasAllPermissions(permissions, ['rbac:role:delete']);

  const rolesQuery = useRolesQuery(page, 20, canView);
  const deleteMutation = useDeleteRoleMutation();

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memiliki izin <span className="font-mono-code">rbac:role:view</span>.
      </Alert>
    );
  }

  const handleDeleteConfirm = () => {
    if (!deletingRole) {
      return;
    }
    deleteMutation.mutate(deletingRole.id, {
      onSuccess: () => {
        notify({ title: `Peran ${deletingRole.name} dihapus`, tone: 'success' });
        setDeletingRole(null);
      },
    });
  };

  const columns: ColumnDef<RoleSummary, unknown>[] = [
    {
      header: 'Peran',
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Link
              href={`/access/roles/${row.original.id}`}
              className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)] hover:underline"
            >
              {row.original.name}
            </Link>
            {row.original.isSystem ? <Badge tone="neutral">Peran Sistem</Badge> : null}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {row.original.description || 'Tanpa keterangan tambahan'}
          </p>
        </div>
      ),
    },
    {
      header: 'Dibuat',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatTanggal(row.original.createdAt)}
        </span>
      ),
    },
    {
      header: 'Aksi',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button asChild variant="secondary" size="sm">
              <Link href={`/access/roles/${item.id}`}>
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Matriks Izin
              </Link>
            </Button>
            {canUpdate ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Ubah peran ${item.name}`}
                onClick={() => {
                  setEditingRole(item);
                  setFormOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
            {canDelete && !item.isSystem ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Hapus peran ${item.name}`}
                onClick={() => {
                  deleteMutation.reset();
                  setDeletingRole(item);
                }}
              >
                <Trash2 className="h-4 w-4 text-[var(--danger)]" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {canCreate ? (
          <Button
            onClick={() => {
              setEditingRole(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Peran
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={rolesQuery.data?.items ?? []}
        meta={rolesQuery.data?.meta}
        onPageChange={setPage}
        isLoading={rolesQuery.isLoading}
        emptyTitle="Belum ada peran terdaftar"
      />

      <RoleFormDialog open={formOpen} onOpenChange={setFormOpen} editingRole={editingRole} />

      <ConfirmDialog
        open={Boolean(deletingRole)}
        onOpenChange={(open) => {
          if (!open) {
            deleteMutation.reset();
            setDeletingRole(null);
          }
        }}
        title={`Hapus peran ${deletingRole?.name ?? ''}?`}
        description="Peran yang masih dipakai oleh pengguna akan ditolak oleh sistem."
        confirmLabel="Hapus Peran"
        isDanger
        isPending={deleteMutation.isPending}
        errorMessage={deleteMutation.error ? getApiErrorMessage(deleteMutation.error) : null}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
