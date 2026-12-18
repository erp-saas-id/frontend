import { AccountsTable } from '@/features/accounts/components/accounts-table';

export default function AccountsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Bagan Akun (COA)
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Daftar akun akuntansi perusahaan dengan proteksi pada empat akun sistem bawaan.
        </p>
      </div>
      <AccountsTable />
    </div>
  );
}
