import { AuditLogsTable } from '@/features/audit-logs/components/audit-logs-table';

export default function AuditLogsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Log Audit Aktivitas
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Jejak pencatatan aksi bisnis beserta identitas permintaan dan muatan perubahan data.
        </p>
      </div>
      <AuditLogsTable />
    </div>
  );
}
