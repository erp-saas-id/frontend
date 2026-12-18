'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { FileCode2 } from 'lucide-react';
import { useState } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSessionQuery } from '@/features/auth/hooks';
import { formatTanggalWaktu } from '@/lib/format/date';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useAuditLogsQuery } from '../hooks';
import type { AuditLogItem } from '../types';
import { AuditMetadataDialog } from './audit-metadata-dialog';

export function AuditLogsTable() {
  const [page, setPage] = useState(1);
  const [entityType, setEntityType] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [selectedItem, setSelectedItem] = useState<AuditLogItem | null>(null);

  const { data: me } = useSessionQuery();
  const canView = hasAllPermissions(me?.permissions ?? [], ['audit:log:view']);

  const logsQuery = useAuditLogsQuery(
    {
      page,
      limit: 20,
      entityType: entityType.trim() || undefined,
      action: actionFilter.trim() || undefined,
    },
    canView,
  );

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin <span className="font-mono-code">audit:log:view</span>.
      </Alert>
    );
  }

  const columns: ColumnDef<AuditLogItem, unknown>[] = [
    {
      header: 'Entitas & Aksi',
      cell: ({ row }) => (
        <div className="space-y-1">
          <Badge tone="neutral">{row.original.entityType}</Badge>
          <p className="font-mono-code text-xs font-medium text-[var(--text-primary)]">
            {row.original.action}
          </p>
        </div>
      ),
    },
    {
      header: 'Request ID',
      cell: ({ row }) => (
        <span className="font-mono-code text-xs text-[var(--text-secondary)]">
          {row.original.requestId ?? '-'}
        </span>
      ),
    },
    {
      header: 'Waktu Kejadian',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatTanggalWaktu(row.original.createdAt)}
        </span>
      ),
    },
    {
      header: 'Metadata',
      cell: ({ row }) => (
        <Button variant="secondary" size="sm" onClick={() => setSelectedItem(row.original)}>
          <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
          Rincian
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Input
          aria-label="Filter tipe entitas audit"
          className="w-52"
          placeholder="Entitas (mis. invoice, role)"
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
        />
        <Input
          aria-label="Filter aksi audit"
          className="w-56"
          placeholder="Aksi (mis. invoice.created)"
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        data={logsQuery.data?.items ?? []}
        meta={logsQuery.data?.meta}
        onPageChange={setPage}
        isLoading={logsQuery.isLoading}
        emptyTitle="Belum ada catatan log audit"
      />

      <AuditMetadataDialog
        item={selectedItem}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      />
    </div>
  );
}
