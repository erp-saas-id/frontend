import { ThemeToggle } from '@/components/layout/theme-toggle';
import { ApexWorkspaceLauncher } from '@/features/auth/components/apex-workspace-launcher';

const MODULE_SCOPES = [
  {
    name: 'Otorisasi & Peran Atomik',
    detail:
      'Pengaturan pengguna, peran khusus, serta pemetaan 38 izin atomik tanpa hak akses payung.',
  },
  {
    name: 'Inventaris Multi-Gudang',
    detail:
      'Pencatatan produk SKU dengan harga satuan Rupiah, batas stok minimum, dan mutasi antar gudang.',
  },
  {
    name: 'Penjualan & Buku Besar Double-Entry',
    detail:
      'Penerbitan faktur tunai atau kredit yang langsung memotong stok serta mencatat jurnal debit-kredit seimbang.',
  },
];

export default function ApexHomePage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--accent)] bg-[var(--accent-subtle)] font-mono-code text-xs font-semibold text-[var(--accent-text)]">
              E
            </span>
            <span className="text-sm font-semibold tracking-tight">ERP SaaS ID</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-6 py-12 lg:grid-cols-12 lg:items-start lg:py-20">
        <section className="space-y-6 lg:col-span-7">
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Sistem operasional terisolasi untuk inventaris, penjualan, dan buku besar perusahaan.
          </h1>
          <p className="max-w-xl text-base text-[var(--text-secondary)] leading-7">
            Setiap organisasi bekerja di subdomain masing-masing dengan data terpisah pada tingkat
            baris basis data, rotasi sesi tertutup, dan jurnal akuntansi otomatis per transaksi.
          </p>

          <dl className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {MODULE_SCOPES.map((scope) => (
              <div key={scope.name} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-4">
                <dt className="text-sm font-semibold text-[var(--text-primary)]">{scope.name}</dt>
                <dd className="text-sm text-[var(--text-secondary)] leading-6 sm:col-span-2">
                  {scope.detail}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <aside className="lg:col-span-5">
          <ApexWorkspaceLauncher />
        </aside>
      </main>
    </div>
  );
}
