'use client';

import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input, SelectInput } from '@/components/ui/input';
import { useSessionQuery } from '@/features/auth/hooks';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useDeleteProductMutation, useProductsQuery } from '../hooks';
import type { ProductItem } from '../types';
import { buildProductColumns } from './product-columns';
import { ProductFormDialog } from './product-form-dialog';

export function ProductsTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'true' | 'false'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [deleting, setDeleting] = useState<ProductItem | null>(null);

  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];

  const canView = hasAllPermissions(perms, ['inventory:product:view']);
  const canCreate = hasAllPermissions(perms, ['inventory:product:create']);
  const canUpdate = hasAllPermissions(perms, ['inventory:product:update']);
  const canDelete = hasAllPermissions(perms, ['inventory:product:delete']);

  const productsQuery = useProductsQuery(
    {
      page,
      limit: 20,
      search: search.trim() || undefined,
      isActive: activeFilter === 'all' ? undefined : activeFilter === 'true',
    },
    canView,
  );
  const deleteMutation = useDeleteProductMutation();

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin <span className="font-mono-code">inventory:product:view</span>
        .
      </Alert>
    );
  }

  const handleDelete = () => {
    if (!deleting) return;
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => {
        notify({ title: `Produk ${deleting.sku} dihapus`, tone: 'success' });
        setDeleting(null);
      },
    });
  };

  const columns = buildProductColumns({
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
        <div className="flex flex-1 flex-wrap gap-2">
          <div className="relative max-w-xs flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <Input
              aria-label="Cari SKU atau nama produk"
              placeholder="Cari SKU atau nama..."
              className="pl-9"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <SelectInput
            aria-label="Filter status produk"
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
            Tambah Produk
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={productsQuery.data?.items ?? []}
        meta={productsQuery.data?.meta}
        onPageChange={setPage}
        isLoading={productsQuery.isLoading}
        emptyTitle="Belum ada produk terdaftar"
      />

      <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} editingProduct={editing} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) {
            deleteMutation.reset();
            setDeleting(null);
          }
        }}
        title={`Hapus produk ${deleting?.sku ?? ''}?`}
        description="Penghapusan ditolak apabila produk masih menyimpan stok positif atau riwayat transaksi."
        confirmLabel="Hapus Produk"
        isDanger
        isPending={deleteMutation.isPending}
        errorMessage={deleteMutation.error ? getApiErrorMessage(deleteMutation.error) : null}
        onConfirm={handleDelete}
      />
    </div>
  );
}
