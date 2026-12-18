'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Eye } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, SelectInput } from '@/components/ui/input';
import { useSessionQuery } from '@/features/auth/hooks';
import { formatRupiah } from '@/lib/format/currency';
import { formatTanggalWaktu } from '@/lib/format/date';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useJournalEntriesQuery } from '../hooks';
import type { JournalEntryDetail } from '../types';
import { JournalDetailDialog } from './journal-detail-dialog';

export function JournalsTable() {
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);
  const [referenceType, setReferenceType] = useState(searchParams.get('referenceType') ?? '');
  const [referenceId, setReferenceId] = useState(searchParams.get('referenceId') ?? '');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: me } = useSessionQuery();
  const canView = hasAllPermissions(me?.permissions ?? [], ['accounting:journal:view']);

  const journalsQuery = useJournalEntriesQuery(
    {
      page,
      limit: 20,
      referenceType: referenceType.trim() || undefined,
      referenceId: referenceId.trim() || undefined,
    },
    canView,
  );

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin{' '}
        <span className="font-mono-code">accounting:journal:view</span>.
      </Alert>
    );
  }

  const columns: ColumnDef<JournalEntryDetail, unknown>[] = [
    {
      header: 'Nomor Jurnal',
      cell: ({ row }) => (
        <div>
          <p className="font-mono-code text-xs font-semibold text-[var(--text-primary)]">
            {row.original.entryNumber}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">{row.original.description}</p>
        </div>
      ),
    },
    {
      header: 'Referensi',
      cell: ({ row }) => <Badge tone="neutral">{row.original.referenceType}</Badge>,
    },
    {
      header: 'Nilai Total',
      cell: ({ row }) => {
        const debitSum = row.original.lines.reduce((acc, line) => acc + line.debit, 0);
        return <span className="font-medium tabular-nums">{formatRupiah(debitSum)}</span>;
      },
    },
    {
      header: 'Tanggal Entri',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatTanggalWaktu(row.original.entryDate)}
        </span>
      ),
    },
    {
      header: 'Aksi',
      cell: ({ row }) => (
        <Button variant="secondary" size="sm" onClick={() => setSelectedId(row.original.id)}>
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Baris Jurnal
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <SelectInput
          aria-label="Filter tipe referensi jurnal"
          className="w-48"
          value={referenceType}
          onChange={(e) => {
            setReferenceType(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua Referensi</option>
          <option value="invoice">invoice</option>
          <option value="invoice_void">invoice_void</option>
        </SelectInput>
        <Input
          aria-label="Filter ID referensi UUID"
          className="max-w-xs font-mono-code text-xs"
          placeholder="Filter UUID referensi..."
          value={referenceId}
          onChange={(e) => {
            setReferenceId(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        data={journalsQuery.data?.items ?? []}
        meta={journalsQuery.data?.meta}
        onPageChange={setPage}
        isLoading={journalsQuery.isLoading}
        emptyTitle="Belum ada entri jurnal tercatat"
      />

      <JournalDetailDialog
        entryId={selectedId}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      />
    </div>
  );
}
