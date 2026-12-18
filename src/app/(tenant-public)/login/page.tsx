import { headers } from 'next/headers';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from '@/features/auth/components/login-form';
import { resolveHostContext } from '@/lib/tenant/resolve-host';

export default async function TenantLoginPage() {
  const reqHeaders = await headers();
  const hostContext = resolveHostContext(
    reqHeaders.get('host'),
    process.env.NEXT_PUBLIC_BASE_DOMAIN ?? 'localhost',
  );
  const tenantSlug = hostContext.kind === 'tenant' ? hostContext.slug : 'perusahaan';

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span>ERP SaaS ID</span>
            <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-code text-xs text-[var(--text-secondary)]">
              {tenantSlug}
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Masuk Ruang Kerja Perusahaan</CardTitle>
          </CardHeader>
          <CardContent>
            <LoginForm tenantSlug={tenantSlug} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
