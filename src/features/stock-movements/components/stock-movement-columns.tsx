import type { ColumnDef } from '@tanstack/react-table';
import { Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatAngka } from '@/lib/format/currency';
import { formatTanggalWaktu } from '@/lib/format/date';
import type { StockMovementItem } from '../types';
import { MOVEMENT_TYPE_LABELS } from '../utils';

export function buildStockMovementColumns(params: {
  productLabels: ReadonlyMap<string, string>;
  warehouseLabels: ReadonlyMap<string, string>;
  canAdjust: boolean;
  onDelete: (item: StockMovementItem) => void;
}): ColumnDef<StockMovementItem, unknown>[] {
  return [
    {
      header: 'Jenis & Sumber',
      cell: ({ row }) => (
        <div className="space-y-1">
          <Badge tone={row.original.movementType === 'out' ? 'warning' : 'neutral'}>
            {MOVEMENT_TYPE_LABELS[row.original.movementType]}
          </Badge>
          <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
            {row.original.referenceType ?? 'manual'}
          </p>
        </div>
      ),
    },
    {
      header: 'Produk',
      cell: ({ row }) => (
        <span className="text-xs font-medium text-[var(--text-primary)]">
          {params.productLabels.get(row.original.productId) ?? row.original.productId}
        </span>
      ),
    },
    {
      header: 'Jalur Gudang',
      cell: ({ row }) => {
        const src = row.original.sourceWarehouseId;
        const dst = row.original.targetWarehouseId;
        return (
          <div className="space-y-0.5 text-xs text-[var(--text-secondary)]">
            {src ? <p>Asal: {params.warehouseLabels.get(src) ?? src}</p> : null}
            {dst ? <p>Tujuan: {params.warehouseLabels.get(dst) ?? dst}</p> : null}
          </div>
        );
      },
    },
    {
      header: 'Kuantitas',
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums">
          {formatAngka(row.original.quantityDelta)}
        </span>
      ),
    },
    {
      header: 'Waktu',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatTanggalWaktu(row.original.createdAt)}
        </span>
      ),
    },
    {
      header: 'Aksi',
      cell: ({ row }) => {
        const isManual = row.original.referenceType === null;
        if (!params.canAdjust || !isManual) {
          return <span className="text-xs text-[var(--text-muted)]">-</span>;
        }
        return (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Hapus mutasi manual"
            onClick={() => params.onDelete(row.original)}
          >
            <Trash2 className="h-4 w-4 text-[var(--danger)]" aria-hidden="true" />
          </Button>
        );
      },
    },
  ];
}
