'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Boxes, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useDeleteWarehouseMutation, useWarehousesQuery } from '../hooks';
import type { WarehouseItem } from '../types';
import { WarehouseFormDialog } from './warehouse-form-dialog';

export function WarehousesTable() {
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WarehouseItem | null>(null);
  const [deleting, setDeleting] = useState<WarehouseItem | null>(null);

  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];

  const canView = hasAllPermissions(perms, ['inventory:warehouse:view']);
  const canCreate = hasAllPermissions(perms, ['inventory:warehouse:create']);
  const canUpdate = hasAllPermissions(perms, ['inventory:warehouse:update']);
  const canDelete = hasAllPermissions(perms, ['inventory:warehouse:delete']);
  const canViewStock = hasAllPermissions(perms, ['inventory:stock:view']);

  const warehousesQuery = useWarehousesQuery(page, 20, canView);
  const deleteMutation = useDeleteWarehouseMutation();

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin{' '}
        <span className="font-mono-code">inventory:warehouse:view</span>.
      </Alert>
    );
  }

  const handleDelete = () => {
    if (!deleting) return;
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => {
        notify({ title: `Gudang ${deleting.code} dihapus`, tone: 'success' });
        setDeleting(null);
      },
    });
  };

  const columns: ColumnDef<WarehouseItem, unknown>[] = [
    {
      header: 'Kode & Gudang',
      cell: ({ row }) => (
        <div>
          <p className="font-mono-code text-xs font-semibold text-[var(--text-primary)]">
            {row.original.code}
          </p>
          <p className="text-sm text-[var(--text-primary)]">{row.original.name}</p>
        </div>
      ),
    },
    {
      header: 'Alamat',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">{row.original.address || '-'}</span>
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
      header: 'Aksi',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="flex items-center gap-1">
            {canViewStock ? (
              <Button asChild variant="secondary" size="sm">
                <Link href={`/inventory/warehouses/${item.id}`}>
                  <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
                  Posisi Stok
                </Link>
              </Button>
            ) : null}
            {canUpdate ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Ubah gudang ${item.name}`}
                onClick={() => {
                  setEditing(item);
                  setFormOpen(true);
                }}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
            {canDelete ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Hapus gudang ${item.name}`}
                onClick={() => {
                  deleteMutation.reset();
                  setDeleting(item);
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
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Gudang
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={warehousesQuery.data?.items ?? []}
        meta={warehousesQuery.data?.meta}
        onPageChange={setPage}
        isLoading={warehousesQuery.isLoading}
        emptyTitle="Belum ada gudang terdaftar"
      />

      <WarehouseFormDialog open={formOpen} onOpenChange={setFormOpen} editingWarehouse={editing} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) {
            deleteMutation.reset();
            setDeleting(null);
          }
        }}
        title={`Hapus gudang ${deleting?.code ?? ''}?`}
        description="Penghapusan gudang ditolak bila masih menyimpan stok positif atau riwayat mutasi."
        confirmLabel="Hapus Gudang"
        isDanger
        isPending={deleteMutation.isPending}
        errorMessage={deleteMutation.error ? getApiErrorMessage(deleteMutation.error) : null}
        onConfirm={handleDelete}
      />
    </div>
  );
}
