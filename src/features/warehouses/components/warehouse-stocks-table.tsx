'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useSessionQuery } from '@/features/auth/hooks';
import { formatAngka } from '@/lib/format/currency';
import { formatTanggalWaktu } from '@/lib/format/date';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useWarehouseDetailQuery, useWarehouseStocksQuery } from '../hooks';
import type { WarehouseStockItem } from '../types';

export function WarehouseStocksTable({ warehouseId }: { warehouseId: string }) {
  const [page, setPage] = useState(1);
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];

  const canViewStock = hasAllPermissions(perms, ['inventory:stock:view']);
  const canViewWarehouse = hasAllPermissions(perms, ['inventory:warehouse:view']);

  const warehouseQuery = useWarehouseDetailQuery(warehouseId, canViewWarehouse);
  const stocksQuery = useWarehouseStocksQuery(warehouseId, page, 20, canViewStock);

  if (!canViewStock) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin <span className="font-mono-code">inventory:stock:view</span>.
      </Alert>
    );
  }

  const columns: ColumnDef<WarehouseStockItem, unknown>[] = [
    {
      header: 'SKU & Produk',
      cell: ({ row }) => (
        <div>
          <p className="font-mono-code text-xs font-semibold text-[var(--text-primary)]">
            {row.original.sku}
          </p>
          <p className="text-sm text-[var(--text-primary)]">{row.original.productName}</p>
        </div>
      ),
    },
    {
      header: 'Jumlah Stok',
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums text-[var(--text-primary)]">
          {formatAngka(row.original.quantity)}
        </span>
      ),
    },
    {
      header: 'Batas Minimum',
      cell: ({ row }) => (
        <span className="tabular-nums text-[var(--text-secondary)]">
          {formatAngka(row.original.minStock)}
        </span>
      ),
    },
    {
      header: 'Kondisi',
      cell: ({ row }) => (
        <Badge tone={row.original.isLowStock ? 'warning' : 'success'}>
          {row.original.isLowStock ? 'Stok Menipis' : 'Cukup'}
        </Badge>
      ),
    },
    {
      header: 'Pembaruan Terakhir',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatTanggalWaktu(row.original.updatedAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <Link
          href="/inventory/warehouses"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Daftar Gudang
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          {warehouseQuery.data ? `Posisi Stok: ${warehouseQuery.data.name}` : 'Posisi Stok Gudang'}
        </h1>
        {warehouseQuery.data ? (
          <p className="mt-1 font-mono-code text-xs text-[var(--text-secondary)]">
            {warehouseQuery.data.code} · {warehouseQuery.data.address || 'Tanpa alamat'}
          </p>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={stocksQuery.data?.items ?? []}
        meta={stocksQuery.data?.meta}
        onPageChange={setPage}
        isLoading={stocksQuery.isLoading}
        emptyTitle="Belum ada stok produk di gudang ini"
      />
    </div>
  );
}
