import type { ColumnDef } from '@tanstack/react-table';
import { Eye } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format/currency';
import { formatTanggal } from '@/lib/format/date';
import type { InvoiceDetail } from '../types';
import { INVOICE_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../utils';

export function buildInvoiceColumns(): ColumnDef<InvoiceDetail, unknown>[] {
  return [
    {
      header: 'Nomor Faktur',
      cell: ({ row }) => (
        <div>
          <Link
            href={`/sales/invoices/${row.original.id}`}
            className="font-mono-code text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)] hover:underline"
          >
            {row.original.invoiceNumber}
          </Link>
          <p className="text-xs text-[var(--text-secondary)]">{row.original.customerName}</p>
        </div>
      ),
    },
    {
      header: 'Pembayaran',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {PAYMENT_METHOD_LABELS[row.original.paymentMethod]}
        </span>
      ),
    },
    {
      header: 'Status',
      cell: ({ row }) => (
        <Badge tone={row.original.status === 'voided' ? 'danger' : 'success'}>
          {INVOICE_STATUS_LABELS[row.original.status] ?? row.original.status}
        </Badge>
      ),
    },
    {
      header: 'Total Nilai',
      cell: ({ row }) => (
        <span className="font-semibold tabular-nums text-[var(--text-primary)]">
          {formatRupiah(row.original.totalAmount)}
        </span>
      ),
    },
    {
      header: 'Tanggal Terbit',
      cell: ({ row }) => (
        <span className="text-xs text-[var(--text-secondary)]">
          {formatTanggal(row.original.issuedAt)}
        </span>
      ),
    },
    {
      header: 'Rincian',
      cell: ({ row }) => (
        <Button asChild variant="secondary" size="sm">
          <Link href={`/sales/invoices/${row.original.id}`}>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Buka
          </Link>
        </Button>
      ),
    },
  ];
}
