'use client';

import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import { useSessionQuery } from '@/features/auth/hooks';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { hasAllPermissions, isOwnerProtectedPermission } from '@/lib/permissions/catalog';
import {
  useAssignRolePermissionMutation,
  usePermissionsQuery,
  useRevokeRolePermissionMutation,
  useRoleDetailQuery,
  useSyncRolePermissionsMutation,
} from '../hooks';
import { groupPermissionsByModule } from '../utils';

export function RolePermissionMatrix({ roleId }: { roleId: string }) {
  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const userPerms = me?.permissions ?? [];

  const canViewRole = hasAllPermissions(userPerms, ['rbac:role:view']);
  const canViewCatalog = hasAllPermissions(userPerms, ['rbac:permission:view']);
  const canAssign = hasAllPermissions(userPerms, ['rbac:role_permission:assign']);
  const canRevoke = hasAllPermissions(userPerms, ['rbac:role_permission:revoke']);
  const canBatchSync = canAssign && canRevoke;

  const roleQuery = useRoleDetailQuery(roleId, canViewRole);
  const permsQuery = usePermissionsQuery(canViewCatalog);
  const syncMutation = useSyncRolePermissionsMutation();
  const assignMutation = useAssignRolePermissionMutation();
  const revokeMutation = useRevokeRolePermissionMutation();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (roleQuery.data) {
      setSelectedIds(roleQuery.data.permissions.map((item) => item.id));
    }
  }, [roleQuery.data]);

  if (!canViewRole || !canViewCatalog) {
    return (
      <Alert tone="warning">
        Diperlukan izin <span className="font-mono-code">rbac:role:view</span> dan{' '}
        <span className="font-mono-code">rbac:permission:view</span> untuk mengelola matriks hak
        akses.
      </Alert>
    );
  }

  if (roleQuery.isLoading || permsQuery.isLoading) {
    return <Skeleton className="h-80 w-full" />;
  }

  if (!roleQuery.data || !permsQuery.data) {
    return <Alert tone="error">Gagal memuat rincian peran atau katalog izin.</Alert>;
  }

  const role = roleQuery.data;
  const isOwnerSystemRole = role.isSystem && role.name === 'Owner';
  const groups = groupPermissionsByModule(permsQuery.data);
  const grantedSet = new Set(role.permissions.map((item) => item.id));
  const draftSet = new Set(selectedIds);
  const isMutating = syncMutation.isPending || assignMutation.isPending || revokeMutation.isPending;

  const handleToggle = async (permId: string, permCode: string, nextChecked: boolean) => {
    if (isOwnerSystemRole && isOwnerProtectedPermission(permCode)) {
      return;
    }
    setErrorMessage(null);
    if (canBatchSync) {
      setSelectedIds((prev) =>
        nextChecked ? [...new Set([...prev, permId])] : prev.filter((id) => id !== permId),
      );
      return;
    }
    try {
      if (nextChecked && canAssign) {
        await assignMutation.mutateAsync({ id: role.id, permissionIds: [permId] });
        notify({ title: `Izin ${permCode} ditambahkan`, tone: 'success' });
      } else if (!nextChecked && canRevoke) {
        await revokeMutation.mutateAsync({ id: role.id, permissionId: permId });
        notify({ title: `Izin ${permCode} dicabut`, tone: 'success' });
      }
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  };

  const handleBatchSave = async () => {
    setErrorMessage(null);
    try {
      await syncMutation.mutateAsync({ id: role.id, permissionIds: selectedIds });
      notify({ title: 'Daftar izin peran berhasil disimpan', tone: 'success' });
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/access/roles"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Daftar Peran
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">{role.name}</h1>
            {role.isSystem ? <Badge tone="neutral">Peran Sistem</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {role.description || 'Pemetaan izin atomik granular untuk peran ini.'}
          </p>
        </div>

        {canBatchSync ? (
          <Button disabled={isMutating} onClick={handleBatchSave}>
            {syncMutation.isPending ? 'Menyimpan...' : `Simpan Perubahan (${selectedIds.length})`}
          </Button>
        ) : null}
      </div>

      {errorMessage ? <Alert tone="error">{errorMessage}</Alert> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map((group) => (
          <Card key={group.module}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{group.label}</CardTitle>
              <span className="font-mono-code text-xs text-[var(--text-muted)]">
                {group.items.length} izin
              </span>
            </CardHeader>
            <CardContent className="divide-y divide-[var(--border-hairline)] p-0">
              {group.items.map((perm) => {
                const lockedOwnerPerm = isOwnerSystemRole && isOwnerProtectedPermission(perm.code);
                const checked = canBatchSync ? draftSet.has(perm.id) : grantedSet.has(perm.id);
                const canToggle =
                  !lockedOwnerPerm &&
                  !isMutating &&
                  (canBatchSync || (checked ? canRevoke : canAssign));

                const controlId = `perm-${perm.id}`;
                return (
                  <label
                    key={perm.id}
                    htmlFor={controlId}
                    className="flex cursor-pointer items-start gap-3 px-4 py-3 text-sm hover:bg-[var(--bg-subtle)]/40"
                  >
                    <Checkbox
                      id={controlId}
                      checked={checked}
                      disabled={!canToggle}
                      aria-label={perm.code}
                      onCheckedChange={(val) => handleToggle(perm.id, perm.code, Boolean(val))}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-xs font-semibold text-[var(--text-primary)]">
                          {perm.code}
                        </span>
                        {lockedOwnerPerm ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Dilindungi sistem
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {perm.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
