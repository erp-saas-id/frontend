'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSessionQuery } from '@/features/auth/hooks';
import { formatRupiah } from '@/lib/format/currency';
import { hasAllPermissions, hasAnyPermission } from '@/lib/permissions/catalog';
import {
  useDashboardInvoicesQuery,
  useDashboardProductsQuery,
  useDashboardTrialBalanceQuery,
} from '../hooks';
import { DashboardInvoicesCard, DashboardProductsCard } from './dashboard-recent-panels';

export function DashboardOverview() {
  const { data: me } = useSessionQuery();
  const permissions = me?.permissions ?? [];

  const canViewReport = hasAllPermissions(permissions, ['accounting:report:view']);
  const canViewProducts = hasAllPermissions(permissions, ['inventory:product:view']);
  const canManageProducts = hasAnyPermission(permissions, [
    'inventory:product:create',
    'inventory:product:update',
    'inventory:product:delete',
  ]);
  const canViewInvoices = hasAllPermissions(permissions, ['accounting:invoice:view']);

  const trialBalance = useDashboardTrialBalanceQuery(canViewReport);
  const products = useDashboardProductsQuery(canViewProducts);
  const invoices = useDashboardInvoicesQuery(canViewInvoices);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Ringkasan Operasional
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Sesi aktif untuk {me?.name ?? '-'} di ruang kerja{' '}
            <span className="font-mono-code text-[var(--text-primary)]">
              {me?.tenantSlug ?? '-'}
            </span>
            .
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasAllPermissions(permissions, ['accounting:invoice:create']) ? (
            <Button asChild size="sm">
              <Link href="/sales/invoices/new">Buat Faktur Penjualan</Link>
            </Button>
          ) : null}
          {canViewProducts ? (
            <Button asChild variant="secondary" size="sm">
              <Link href="/inventory/products">
                {canManageProducts ? 'Kelola Produk' : 'Lihat Produk'}
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      {canViewReport ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>Posisi Neraca Saldo</CardTitle>
            {trialBalance.data ? (
              <Badge tone={trialBalance.data.isBalanced ? 'success' : 'danger'}>
                {trialBalance.data.isBalanced ? 'Seimbang' : 'Selisih Terdeteksi'}
              </Badge>
            ) : null}
          </CardHeader>
          <CardContent>
            {trialBalance.isLoading ? (
              <Skeleton className="h-12 w-full" />
            ) : trialBalance.data ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Total Debit Buku Besar</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                    {formatRupiah(trialBalance.data.grandTotalDebit)}
                  </p>
                </div>
                <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3.5">
                  <p className="text-xs text-[var(--text-secondary)]">Total Kredit Buku Besar</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                    {formatRupiah(trialBalance.data.grandTotalCredit)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">
                Data neraca saldo belum tersedia.
              </p>
            )}
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {canViewInvoices ? (
          <DashboardInvoicesCard
            items={invoices.data?.items ?? []}
            isLoading={invoices.isLoading}
          />
        ) : null}

        {canViewProducts ? (
          <DashboardProductsCard
            items={products.data?.items ?? []}
            isLoading={products.isLoading}
          />
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hak Akses Sesi Aktif ({permissions.length} Izin)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1.5">
            {permissions.map((code) => (
              <span
                key={code}
                className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-code text-[11px] text-[var(--text-secondary)]"
              >
                {code}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
