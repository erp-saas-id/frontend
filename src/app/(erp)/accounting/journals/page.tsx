import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { JournalsTable } from '@/features/journals/components/journals-table';

export default function JournalsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Jurnal Umum
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Catatan entri buku besar double-entry hasil penerbitan maupun pembatalan faktur.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <JournalsTable />
      </Suspense>
    </div>
  );
}
