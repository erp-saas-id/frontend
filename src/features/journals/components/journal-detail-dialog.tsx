'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatRupiah } from '@/lib/format/currency';
import { formatTanggalWaktu } from '@/lib/format/date';
import { useJournalEntryDetailQuery } from '../hooks';

export function JournalDetailDialog({
  entryId,
  onOpenChange,
}: {
  entryId: string | null;
  onOpenChange: (open: boolean) => void;
}) {
  const detailQuery = useJournalEntryDetailQuery(entryId ?? '', Boolean(entryId));
  const entry = detailQuery.data;

  return (
    <Dialog open={Boolean(entryId)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-mono-code">
            {entry ? entry.entryNumber : 'Rincian Jurnal Umum'}
          </DialogTitle>
          <DialogDescription>
            {entry
              ? `${entry.description} · ${formatTanggalWaktu(entry.entryDate)}`
              : 'Memuat rincian baris debit dan kredit buku besar.'}
          </DialogDescription>
        </DialogHeader>

        {detailQuery.isLoading || !entry ? (
          <Skeleton className="h-44 w-full" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Akun</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>Debit</TableHead>
                <TableHead>Kredit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entry.lines.map((line) => (
                <TableRow key={line.id}>
                  <TableCell>
                    <p className="font-mono-code text-xs font-semibold">{line.accountCode}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{line.accountName}</p>
                  </TableCell>
                  <TableCell className="text-xs text-[var(--text-secondary)]">
                    {line.description}
                  </TableCell>
                  <TableCell className="font-medium tabular-nums">
                    {line.debit > 0 ? formatRupiah(line.debit) : '-'}
                  </TableCell>
                  <TableCell className="font-medium tabular-nums">
                    {line.credit > 0 ? formatRupiah(line.credit) : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
}
