'use client';

import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ACCOUNT_TYPE_LABELS } from '@/features/accounts/schemas';
import type { AccountType } from '@/features/accounts/types';
import { useSessionQuery } from '@/features/auth/hooks';
import { formatRupiah } from '@/lib/format/currency';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useTrialBalanceQuery } from '../hooks';

export function TrialBalanceView() {
  const { data: me } = useSessionQuery();
  const canView = hasAllPermissions(me?.permissions ?? [], ['accounting:report:view']);
  const reportQuery = useTrialBalanceQuery(canView);

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin <span className="font-mono-code">accounting:report:view</span>
        .
      </Alert>
    );
  }

  if (reportQuery.isLoading) {
    return <Skeleton className="h-72 w-full" />;
  }

  if (!reportQuery.data) {
    return <Alert tone="error">Gagal memuat laporan neraca saldo.</Alert>;
  }

  const report = reportQuery.data;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>Neraca Saldo Buku Besar</CardTitle>
        <Badge tone={report.isBalanced ? 'success' : 'danger'}>
          {report.isBalanced ? 'Seimbang' : 'Tidak Seimbang'}
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Kode</TableHead>
              <TableHead>Nama Akun</TableHead>
              <TableHead>Tipe</TableHead>
              <TableHead>Total Debit</TableHead>
              <TableHead>Total Kredit</TableHead>
              <TableHead>Saldo Bersih</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {report.accounts.map((row) => (
              <TableRow key={row.accountId}>
                <TableCell className="font-mono-code text-xs font-semibold">{row.code}</TableCell>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell className="text-xs text-[var(--text-secondary)]">
                  {ACCOUNT_TYPE_LABELS[row.accountType as AccountType] ?? row.accountType}
                </TableCell>
                <TableCell className="tabular-nums">{formatRupiah(row.totalDebit)}</TableCell>
                <TableCell className="tabular-nums">{formatRupiah(row.totalCredit)}</TableCell>
                <TableCell className="font-semibold tabular-nums">
                  {formatRupiah(row.netBalance)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="grid gap-3 border-t border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 px-4 py-3 text-sm sm:grid-cols-2">
          <div className="flex items-center justify-between sm:justify-start sm:gap-3">
            <span className="text-[var(--text-secondary)]">Grand Total Debit:</span>
            <span className="font-semibold tabular-nums text-[var(--text-primary)]">
              {formatRupiah(report.grandTotalDebit)}
            </span>
          </div>
          <div className="flex items-center justify-between sm:justify-end sm:gap-3">
            <span className="text-[var(--text-secondary)]">Grand Total Kredit:</span>
            <span className="font-semibold tabular-nums text-[var(--text-primary)]">
              {formatRupiah(report.grandTotalCredit)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
