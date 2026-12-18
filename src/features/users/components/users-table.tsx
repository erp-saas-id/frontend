'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Plus, Trash2, UserCog } from 'lucide-react';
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
import { hasAllPermissions, hasAnyPermission } from '@/lib/permissions/catalog';
import { useDeleteUserMutation, useUsersQuery } from '../hooks';
import type { UserItem } from '../types';
import { CreateUserDialog } from './create-user-dialog';
import { EditUserDialog } from './edit-user-dialog';
import { UserRolesDialog } from './user-roles-dialog';

export function UsersTable() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [roleUser, setRoleUser] = useState<UserItem | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserItem | null>(null);

  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];

  const canView = hasAllPermissions(perms, ['rbac:user:view']);
  const canCreate = hasAllPermissions(perms, ['rbac:user:create']);
  const canUpdate = hasAllPermissions(perms, ['rbac:user:update']);
  const canDelete = hasAllPermissions(perms, ['rbac:user:delete']);
  const canViewRoles = hasAllPermissions(perms, ['rbac:role:view']);
  const canManageUserRoles = hasAnyPermission(perms, [
    'rbac:user_role:assign',
    'rbac:user_role:revoke',
  ]);

  const usersQuery = useUsersQuery(page, 20, canView);
  const deleteMutation = useDeleteUserMutation();

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin <span className="font-mono-code">rbac:user:view</span>.
      </Alert>
    );
  }

  const updateDeletingUser = (user: UserItem | null) => {
    deleteMutation.reset();
    setDeletingUser(user);
  };

  const handleDelete = () => {
    if (!deletingUser) return;
    deleteMutation.mutate(deletingUser.id, {
      onSuccess: () => {
        notify({ title: `Pengguna ${deletingUser.name} dihapus`, tone: 'success' });
        setDeletingUser(null);
      },
    });
  };

  const columns: ColumnDef<UserItem, unknown>[] = [
    {
      header: 'Pengguna',
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-[var(--text-primary)]">{row.original.name}</p>
          <p className="font-mono-code text-xs text-[var(--text-secondary)]">
            {row.original.email}
          </p>
        </div>
      ),
    },
    {
      header: 'Peran',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.roles.map((r) => (
            <Badge key={r.id} tone="neutral">
              {r.name}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      header: 'Status',
      cell: ({ row }) => (
        <Badge tone={row.original.isActive ? 'success' : 'danger'}>
          {row.original.isActive ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      header: 'Terdaftar',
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
            {canManageUserRoles && canViewRoles ? (
              <Button variant="secondary" size="sm" onClick={() => setRoleUser(item)}>
                <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
                Peran
              </Button>
            ) : null}
            {canUpdate ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Ubah pengguna ${item.name}`}
                onClick={() => setEditingUser(item)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
            {canDelete ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Hapus pengguna ${item.name}`}
                onClick={() => updateDeletingUser(item)}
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
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Pengguna
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={usersQuery.data?.items ?? []}
        meta={usersQuery.data?.meta}
        onPageChange={setPage}
        isLoading={usersQuery.isLoading}
        emptyTitle="Belum ada pengguna terdaftar"
      />

      <CreateUserDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        canLoadRoles={canViewRoles}
      />

      <EditUserDialog
        user={editingUser}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
      />
      <UserRolesDialog
        user={roleUser}
        onOpenChange={(open) => {
          if (!open) setRoleUser(null);
        }}
      />
      <ConfirmDialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => {
          if (!open) updateDeletingUser(null);
        }}
        title={`Hapus pengguna ${deletingUser?.name ?? ''}?`}
        description="Penghapusan Owner aktif terakhir akan ditolak sistem untuk menjaga kendali organisasi."
        confirmLabel="Hapus Pengguna"
        isDanger
        isPending={deleteMutation.isPending}
        errorMessage={deleteMutation.error ? getApiErrorMessage(deleteMutation.error) : null}
        onConfirm={handleDelete}
      />
    </div>
  );
}
