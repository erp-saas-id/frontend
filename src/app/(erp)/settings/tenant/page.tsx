import { TenantProfileForm } from '@/features/tenant/components/tenant-profile-form';

export default function TenantSettingsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Profil Perusahaan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Pengaturan identitas nama organisasi dan status ruang kerja aktif.
        </p>
      </div>
      <TenantProfileForm />
    </div>
  );
}
