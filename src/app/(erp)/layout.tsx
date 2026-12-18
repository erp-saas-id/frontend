'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { ErpShell } from '@/components/layout/erp-shell';
import { Skeleton } from '@/components/ui/skeleton';
import { useSessionQuery } from '@/features/auth/hooks';
import { setUnauthorizedHandler } from '@/lib/api/client';

export default function ErpWorkspaceLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading, isError } = useSessionQuery();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      queryClient.clear();
      router.replace('/login');
    });
    return () => setUnauthorizedHandler(null);
  }, [queryClient, router]);

  useEffect(() => {
    if (!isLoading && (isError || !user)) {
      router.replace('/login');
    }
  }, [isError, isLoading, router, user]);

  if (isLoading || !user) {
    return (
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-4 px-6 py-10">
        <Skeleton className="h-10 w-52" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return <ErpShell user={user}>{children}</ErpShell>;
}
