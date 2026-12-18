import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-start justify-center px-6 py-16">
      <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)] leading-6">
        Alamat yang dituju tidak tersedia atau sudah dipindahkan.
      </p>
      <div className="mt-6">
        <Button asChild variant="secondary">
          <Link href="/">Kembali ke Halaman Utama</Link>
        </Button>
      </div>
    </main>
  );
}
