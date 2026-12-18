import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ApexHomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">ERP SaaS ID</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)] leading-6">
            Platform operasional multi-tenant untuk inventaris gudang, faktur penjualan, pembukuan
            double-entry, dan manajemen hak akses atomik.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/register">Daftarkan Perusahaan Baru</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
