'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRupiah } from '@/lib/format/currency';
import { formatTanggal } from '@/lib/format/date';
import type { DashboardInvoiceSummary, DashboardProductSummary } from '../types';

export function DashboardInvoicesCard({
  items,
  isLoading,
}: {
  items: DashboardInvoiceSummary[];
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Faktur Penjualan Terbaru</CardTitle>
        <Link
          href="/sales/invoices"
          className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
        >
          Lihat Semua
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : items.length > 0 ? (
          <ul className="divide-y divide-[var(--border-hairline)]">
            {items.map((inv) => (
              <li
                key={inv.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <Link
                    href={`/sales/invoices/${inv.id}`}
                    className="font-mono-code text-xs font-semibold text-[var(--text-primary)] hover:underline"
                  >
                    {inv.invoiceNumber}
                  </Link>
                  <p className="truncate text-xs text-[var(--text-secondary)]">
                    {inv.customerName} · {formatTanggal(inv.issuedAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium tabular-nums text-[var(--text-primary)]">
                    {formatRupiah(inv.totalAmount)}
                  </p>
                  <Badge tone={inv.status === 'voided' ? 'danger' : 'success'}>{inv.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-4 text-sm text-[var(--text-secondary)]">
            Belum ada faktur penjualan yang dicatat.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardProductsCard({
  items,
  isLoading,
}: {
  items: DashboardProductSummary[];
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Katalog Produk Terdaftar</CardTitle>
        <Link
          href="/inventory/products"
          className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
        >
          Buka Katalog
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : items.length > 0 ? (
          <ul className="divide-y divide-[var(--border-hairline)]">
            {items.map((prod) => (
              <li
                key={prod.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--text-primary)]">{prod.name}</p>
                  <p className="font-mono-code text-xs text-[var(--text-muted)]">
                    {prod.sku} · Min {prod.minStock}
                  </p>
                </div>
                <p className="shrink-0 font-medium tabular-nums text-[var(--text-primary)]">
                  {formatRupiah(prod.sellingPrice)}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-4 text-sm text-[var(--text-secondary)]">
            Belum ada produk di katalog perusahaan.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
