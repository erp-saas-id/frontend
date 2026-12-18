'use client';

import { useEffect, useState } from 'react';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSessionQuery } from '@/features/auth/hooks';
import { useRolesQuery } from '@/features/rbac/hooks';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import {
  useAssignUserRolesMutation,
  useRevokeUserRoleMutation,
  useSyncUserRolesMutation,
} from '../hooks';
import type { UserItem } from '../types';

export function UserRolesDialog({
  user,
  onOpenChange,
}: {
  user: UserItem | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];
  const canAssign = hasAllPermissions(perms, ['rbac:user_role:assign']);
  const canRevoke = hasAllPermissions(perms, ['rbac:user_role:revoke']);
  const canBatchSync = canAssign && canRevoke;
  const canViewRoles = hasAllPermissions(perms, ['rbac:role:view']);

  const rolesQuery = useRolesQuery(1, 50, Boolean(user) && canViewRoles);
  const syncMutation = useSyncUserRolesMutation();
  const assignMutation = useAssignUserRolesMutation();
  const revokeMutation = useRevokeUserRoleMutation();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setErrorMessage(null);
      setSelectedIds(user.roles.map((r) => r.id));
    }
  }, [user]);

  const isPending = syncMutation.isPending || assignMutation.isPending || revokeMutation.isPending;

  const currentAssignedIds = new Set((user?.roles ?? []).map((r) => r.id));

  const handleToggle = async (roleId: string, nextChecked: boolean) => {
    if (!user) {
      return;
    }
    setErrorMessage(null);

    if (canBatchSync) {
      setSelectedIds((prev) =>
        nextChecked ? [...new Set([...prev, roleId])] : prev.filter((id) => id !== roleId),
      );
      return;
    }

    try {
      if (nextChecked && canAssign) {
        await assignMutation.mutateAsync({ id: user.id, roleIds: [roleId] });
        setSelectedIds((prev) => [...new Set([...prev, roleId])]);
        notify({ title: 'Peran pengguna ditambahkan', tone: 'success' });
      } else if (!nextChecked && canRevoke) {
        await revokeMutation.mutateAsync({ id: user.id, roleId });
        setSelectedIds((prev) => prev.filter((id) => id !== roleId));
        notify({ title: 'Peran pengguna dilepas', tone: 'success' });
      }
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  };

  const handleSave = async () => {
    if (!user) {
      return;
    }
    if (selectedIds.length === 0) {
      setErrorMessage('Pengguna wajib memiliki minimal satu peran.');
      return;
    }
    setErrorMessage(null);
    try {
      await syncMutation.mutateAsync({ id: user.id, roleIds: selectedIds });
      notify({ title: 'Peran pengguna berhasil disimpan', tone: 'success' });
      onOpenChange(false);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  };

  return (
    <Dialog open={Boolean(user)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Atur Peran {user?.name}</DialogTitle>
          <DialogDescription>
            Setiap pengguna wajib memegang minimal satu peran. Pelepasan Owner aktif terakhir akan
            ditolak sistem.
          </DialogDescription>
        </DialogHeader>

        {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}

        <div className="max-h-64 space-y-2 overflow-y-auto rounded border border-[var(--border-hairline)] p-3">
          {(rolesQuery.data?.items ?? []).map((role) => {
            const isChecked = canBatchSync
              ? selectedIds.includes(role.id)
              : currentAssignedIds.has(role.id);
            const canToggle = !isPending && (canBatchSync || (isChecked ? canRevoke : canAssign));
            const controlId = `user-role-${role.id}`;
            return (
              <label
                key={role.id}
                htmlFor={controlId}
                className="flex cursor-pointer items-center gap-2.5 text-sm"
              >
                <Checkbox
                  id={controlId}
                  checked={isChecked}
                  disabled={!canToggle}
                  aria-label={role.name}
                  onCheckedChange={(val) => handleToggle(role.id, Boolean(val))}
                />
                <span className="font-medium text-[var(--text-primary)]">{role.name}</span>
              </label>
            );
          })}
        </div>

        <DialogFooter>
          <Button variant="secondary" disabled={isPending} onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
          {canBatchSync ? (
            <Button disabled={isPending} onClick={handleSave}>
              {syncMutation.isPending ? 'Menyimpan...' : 'Simpan Peran'}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
