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
import { useProductsQuery } from '@/features/products/hooks';
import { useWarehousesQuery } from '@/features/warehouses/hooks';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useDeleteStockMovementMutation, useStockMovementsQuery } from '../hooks';
import type { MovementType, StockMovementItem } from '../types';
import { filterMovementTypesByPermissions } from '../utils';
import { buildStockMovementColumns } from './stock-movement-columns';
import { StockMovementDialog } from './stock-movement-dialog';

export function StockMovementsTable() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState<MovementType | ''>('');
  const [warehouseFilter, setWarehouseFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<StockMovementItem | null>(null);

  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];

  const canViewStock = hasAllPermissions(perms, ['inventory:stock:view']);
  const canViewProducts = hasAllPermissions(perms, ['inventory:product:view']);
  const canViewWarehouses = hasAllPermissions(perms, ['inventory:warehouse:view']);
  const canAdjust = hasAllPermissions(perms, ['inventory:stock:adjust']);
  const allowedTypes = filterMovementTypesByPermissions(perms);

  const movementsQuery = useStockMovementsQuery(
    {
      page,
      limit: 20,
      movementType: typeFilter || undefined,
      warehouseId: warehouseFilter || undefined,
    },
    canViewStock,
  );
  const productsQuery = useProductsQuery({ page: 1, limit: 100 }, canViewProducts);
  const warehousesQuery = useWarehousesQuery(1, 100, canViewWarehouses);
  const deleteMutation = useDeleteStockMovementMutation();

  if (!canViewStock) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin <span className="font-mono-code">inventory:stock:view</span>.
      </Alert>
    );
  }

  const productLabels = new Map(
    (productsQuery.data?.items ?? []).map((p) => [p.id, `${p.sku} · ${p.name}`]),
  );
  const warehouseLabels = new Map(
    (warehousesQuery.data?.items ?? []).map((w) => [w.id, `${w.code} · ${w.name}`]),
  );

  const handleDelete = () => {
    if (!deleting) return;
    deleteMutation.mutate(deleting.id, {
      onSuccess: () => {
        notify({ title: 'Mutasi manual dibatalkan dan stok dikembalikan', tone: 'success' });
        setDeleting(null);
      },
    });
  };

  const columns = buildStockMovementColumns({
    productLabels,
    warehouseLabels,
    canAdjust,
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
            aria-label="Filter jenis mutasi"
            className="w-48"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as MovementType | '');
              setPage(1);
            }}
          >
            <option value="">Semua Jenis Mutasi</option>
            <option value="in">Stok Masuk</option>
            <option value="out">Stok Keluar</option>
            <option value="transfer">Transfer Antar Gudang</option>
            <option value="adjust">Penyesuaian Stok</option>
          </SelectInput>
          {canViewWarehouses ? (
            <SelectInput
              aria-label="Filter gudang"
              className="w-52"
              value={warehouseFilter}
              onChange={(e) => {
                setWarehouseFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Semua Gudang</option>
              {(warehousesQuery.data?.items ?? []).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.code} - {w.name}
                </option>
              ))}
            </SelectInput>
          ) : null}
        </div>

        {allowedTypes.length > 0 ? (
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Catat Mutasi Stok
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={movementsQuery.data?.items ?? []}
        meta={movementsQuery.data?.meta}
        onPageChange={setPage}
        isLoading={movementsQuery.isLoading}
        emptyTitle="Belum ada riwayat mutasi stok"
      />

      <StockMovementDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        allowedTypes={allowedTypes}
        products={productsQuery.data?.items ?? []}
        warehouses={warehousesQuery.data?.items ?? []}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) {
            deleteMutation.reset();
            setDeleting(null);
          }
        }}
        title="Hapus mutasi stok manual?"
        description="Sistem akan membalik kuantitas stok gudang secara atomik sepanjang tidak menghasilkan saldo negatif."
        confirmLabel="Hapus Mutasi"
        isDanger
        isPending={deleteMutation.isPending}
        errorMessage={deleteMutation.error ? getApiErrorMessage(deleteMutation.error) : null}
        onConfirm={handleDelete}
      />
    </div>
  );
}
