import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatAngka, formatRupiah } from '@/lib/format/currency';
import type { ProductItem } from '../types';

export function buildProductColumns(params: {
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (item: ProductItem) => void;
  onDelete: (item: ProductItem) => void;
}): ColumnDef<ProductItem, unknown>[] {
  return [
    {
      header: 'SKU & Produk',
      cell: ({ row }) => (
        <div>
          <p className="font-mono-code text-xs font-semibold text-[var(--text-primary)]">
            {row.original.sku}
          </p>
          <p className="text-sm text-[var(--text-primary)]">{row.original.name}</p>
        </div>
      ),
    },
    {
      header: 'Harga Beli',
      cell: ({ row }) => (
        <span className="tabular-nums text-[var(--text-secondary)]">
          {formatRupiah(row.original.purchasePrice)}
        </span>
      ),
    },
    {
      header: 'Harga Jual',
      cell: ({ row }) => (
        <span className="font-medium tabular-nums text-[var(--text-primary)]">
          {formatRupiah(row.original.sellingPrice)}
        </span>
      ),
    },
    {
      header: 'Min Stok',
      cell: ({ row }) => <span className="tabular-nums">{formatAngka(row.original.minStock)}</span>,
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
            {params.canUpdate ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Ubah produk ${item.name}`}
                onClick={() => params.onEdit(item)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
            {params.canDelete ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Hapus produk ${item.name}`}
                onClick={() => params.onDelete(item)}
              >
                <Trash2 className="h-4 w-4 text-[var(--danger)]" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        );
      },
    },
  ];
}
