import { WarehousesTable } from '@/features/warehouses/components/warehouses-table';

export default function WarehousesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Daftar Gudang
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Kelola lokasi penyimpanan fisik serta pantau ketersediaan stok tiap gudang.
        </p>
      </div>
      <WarehousesTable />
    </div>
  );
}
