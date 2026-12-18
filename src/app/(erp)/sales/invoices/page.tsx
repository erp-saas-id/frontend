import { InvoicesTable } from '@/features/invoices/components/invoices-table';

export default function InvoicesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Faktur Penjualan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Kelola penerbitan faktur multi-gudang, pembatalan void, dan pembalikan buku besar.
        </p>
      </div>
      <InvoicesTable />
    </div>
  );
}
