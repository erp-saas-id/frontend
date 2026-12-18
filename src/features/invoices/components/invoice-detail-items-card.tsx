import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatAngka, formatRupiah } from '@/lib/format/currency';
import { formatTanggalWaktu } from '@/lib/format/date';
import type { InvoiceItemDetail } from '../types';

export function InvoiceDetailItemsCard({
  items,
  totalAmount,
  issuedAt,
}: {
  items: InvoiceItemDetail[];
  totalAmount: number;
  issuedAt: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Rincian Item Faktur</CardTitle>
        <span className="text-xs text-[var(--text-secondary)]">
          Terbit: {formatTanggalWaktu(issuedAt)}
        </span>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produk</TableHead>
              <TableHead>Gudang</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Harga Satuan</TableHead>
              <TableHead>Subtotal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <p className="font-mono-code text-xs font-semibold">{item.productSku}</p>
                  <p className="text-sm">{item.productName}</p>
                </TableCell>
                <TableCell className="font-mono-code text-xs">{item.warehouseCode}</TableCell>
                <TableCell className="tabular-nums">{formatAngka(item.quantity)}</TableCell>
                <TableCell className="tabular-nums">{formatRupiah(item.unitPrice)}</TableCell>
                <TableCell className="font-semibold tabular-nums">
                  {formatRupiah(item.subtotal)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex justify-end border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 px-4 py-3 text-sm">
          <span className="mr-3 text-[var(--text-secondary)]">Total Faktur:</span>
          <span className="font-semibold tabular-nums text-[var(--text-primary)]">
            {formatRupiah(totalAmount)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
