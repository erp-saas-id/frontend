import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RegisterForm } from '@/features/auth/components/register-form';

const INITIAL_SEEDS = [
  'Tiga peran sistem bawaan: Owner, Manager, dan Staff beserta peta izin masing-masing.',
  'Katalog penuh 38 izin atomik dari manajemen perusahaan hingga log audit.',
  'Empat akun dasar Bagan Akun: Kas (1001), Piutang Usaha (1002), Persediaan (1003), dan Pendapatan (4001).',
];

export default function RegisterTenantPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="text-sm font-semibold tracking-tight">
            ERP SaaS ID
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-6 py-10 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pendaftaran Perusahaan Baru</CardTitle>
            </CardHeader>
            <CardContent>
              <RegisterForm />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Persiapan ruang kerja dalam satu transaksi atomik
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-6">
            Setelah formulir dikirim, sistem membentuk entitas perusahaan dan kelengkapan awal
            secara serentak.
          </p>
          <ul className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4 text-sm text-[var(--text-secondary)] leading-6">
            {INITIAL_SEEDS.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="font-mono-code text-[var(--accent-text)]">-</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>
      </main>
    </div>
  );
}
