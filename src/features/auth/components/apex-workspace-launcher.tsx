'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { buildTenantOriginUrl, normalizeSlugInput } from '@/lib/tenant/resolve-host';
import { type WorkspaceSlugValues, workspaceSlugSchema } from '../schemas';

export function ApexWorkspaceLauncher() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<WorkspaceSlugValues>({
    resolver: zodResolver(workspaceSlugSchema),
    defaultValues: { slug: '' },
  });

  const currentSlug = watch('slug');
  const baseDomain = process.env.NEXT_PUBLIC_BASE_DOMAIN ?? 'localhost';
  const appPort = process.env.NEXT_PUBLIC_APP_PORT ?? '23000';

  const onSubmit = (values: WorkspaceSlugValues) => {
    const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';
    const port =
      typeof window !== 'undefined' && window.location.port ? window.location.port : appPort;
    const targetUrl = buildTenantOriginUrl(values.slug, {
      protocol,
      baseDomain,
      port,
      path: '/login',
    });
    window.location.assign(targetUrl);
  };

  return (
    <div className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6">
      <h2 className="text-lg font-semibold text-[var(--text-primary)]">
        Masuk ke Ruang Kerja Perusahaan
      </h2>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-6">
        Masukkan pengenal subdomain perusahaan Anda untuk membuka halaman masuk masing-masing
        organisasi.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="workspace-slug">Slug Perusahaan</Label>
          <div className="flex items-stretch gap-2">
            <Input
              id="workspace-slug"
              placeholder="pt-maju-jaya"
              className="font-mono-code"
              autoComplete="organization"
              {...register('slug', {
                onChange: (event) => {
                  const raw = String((event.target as HTMLInputElement).value);
                  setValue('slug', normalizeSlugInput(raw), { shouldValidate: false });
                },
              })}
            />
          </div>
          <p className="font-mono-code text-xs text-[var(--text-muted)]">
            {currentSlug
              ? `${currentSlug}.${baseDomain}:${appPort}`
              : `nama-perusahaan.${baseDomain}:${appPort}`}
          </p>
          {errors.slug ? (
            <p className="text-xs text-[var(--danger)]">{errors.slug.message}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <Button type="submit" className="w-full justify-between">
            <span>Buka Halaman Masuk Perusahaan</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button asChild variant="secondary" className="w-full">
            <Link href="/register">Daftarkan Perusahaan Baru</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
