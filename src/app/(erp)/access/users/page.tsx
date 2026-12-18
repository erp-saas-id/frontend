import { UsersTable } from '@/features/users/components/users-table';

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Pengguna Perusahaan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Kelola anggota tim, status akun, serta penugasan peran tiap pengguna.
        </p>
      </div>
      <UsersTable />
    </div>
  );
}
