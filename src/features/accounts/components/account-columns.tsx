import type { ColumnDef } from '@tanstack/react-table';
import { Lock, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ACCOUNT_TYPE_LABELS } from '../schemas';
import type { AccountItem } from '../types';

export function buildAccountColumns(params: {
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (item: AccountItem) => void;
  onDelete: (item: AccountItem) => void;
}): ColumnDef<AccountItem, unknown>[] {
  return [
    {
      header: 'Kode & Nama Akun',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="font-mono-code text-xs font-semibold text-[var(--text-primary)]">
            {row.original.code}
          </span>
          <span className="text-sm text-[var(--text-primary)]">{row.original.name}</span>
          {row.original.isSystem ? (
            <Badge tone="neutral">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Sistem
            </Badge>
          ) : null}
        </div>
      ),
    },
    {
      header: 'Tipe Akun',
      cell: ({ row }) => (
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {ACCOUNT_TYPE_LABELS[row.original.accountType] ?? row.original.accountType}
        </span>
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
            {params.canUpdate ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Ubah akun ${item.code}`}
                onClick={() => params.onEdit(item)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
            {params.canDelete && !item.isSystem ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Hapus akun ${item.code}`}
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
