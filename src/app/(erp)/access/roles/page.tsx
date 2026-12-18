import { RolesTable } from '@/features/rbac/components/roles-table';

export default function RolesPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Peran & Hak Akses
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Kelola peran perusahaan serta pemetaan 38 izin atomik lintas modul.
        </p>
      </div>
      <RolesTable />
    </div>
  );
}
