'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { SelectInput } from '@/components/ui/input';
import { useSessionQuery } from '@/features/auth/hooks';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useInvoicesQuery } from '../hooks';
import type { InvoiceStatus, PaymentMethod } from '../types';
import { buildInvoiceColumns } from './invoice-columns';

export function InvoicesTable() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | ''>('');
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | ''>('');

  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];
  const canView = hasAllPermissions(perms, ['accounting:invoice:view']);
  const canCreate = hasAllPermissions(perms, ['accounting:invoice:create']);

  const invoicesQuery = useInvoicesQuery(
    {
      page,
      limit: 20,
      status: statusFilter || undefined,
      paymentMethod: methodFilter || undefined,
    },
    canView,
  );

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin{' '}
        <span className="font-mono-code">accounting:invoice:view</span>.
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <SelectInput
            aria-label="Filter status faktur"
            className="w-44"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as InvoiceStatus | '');
              setPage(1);
            }}
          >
            <option value="">Semua Status</option>
            <option value="issued">Diterbitkan</option>
            <option value="voided">Dibatalkan (Void)</option>
          </SelectInput>
          <SelectInput
            aria-label="Filter metode pembayaran"
            className="w-48"
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value as PaymentMethod | '');
              setPage(1);
            }}
          >
            <option value="">Semua Pembayaran</option>
            <option value="cash">Tunai</option>
            <option value="credit">Kredit</option>
          </SelectInput>
        </div>

        {canCreate ? (
          <Button asChild>
            <Link href="/sales/invoices/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Buat Faktur Penjualan
            </Link>
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={buildInvoiceColumns()}
        data={invoicesQuery.data?.items ?? []}
        meta={invoicesQuery.data?.meta}
        onPageChange={setPage}
        isLoading={invoicesQuery.isLoading}
        emptyTitle="Belum ada faktur penjualan"
      />
    </div>
  );
}
