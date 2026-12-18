import { StockMovementsTable } from '@/features/stock-movements/components/stock-movements-table';

export default function StockMovementsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Mutasi Stok Gudang
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Pantau riwayat barang masuk, keluar, transfer antar gudang, serta penyesuaian stok.
        </p>
      </div>
      <StockMovementsTable />
    </div>
  );
}
