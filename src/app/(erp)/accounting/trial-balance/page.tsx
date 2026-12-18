import { TrialBalanceView } from '@/features/journals/components/trial-balance-view';

export default function TrialBalancePage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Laporan Neraca Saldo
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Agregasi saldo debit, kredit, dan keseimbangan keseluruhan akun buku besar perusahaan.
        </p>
      </div>
      <TrialBalanceView />
    </div>
  );
}
