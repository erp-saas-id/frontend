'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { buildTenantOriginUrl, normalizeSlugInput } from '@/lib/tenant/resolve-host';
import { useRegisterTenantMutation } from '../hooks';
import { type RegisterTenantValues, registerTenantSchema } from '../schemas';
import type { RegisterTenantResult } from '../types';

export function RegisterForm() {
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdTenant, setCreatedTenant] = useState<RegisterTenantResult | null>(null);
  const registerMutation = useRegisterTenantMutation();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    watch,
    formState: { errors },
  } = useForm<RegisterTenantValues>({
    resolver: zodResolver(registerTenantSchema),
    defaultValues: {
      tenantName: '',
      tenantSlug: '',
      adminName: '',
      adminEmail: '',
      adminPassword: '',
    },
  });

  const slugValue = watch('tenantSlug');
  const baseDomain = process.env.NEXT_PUBLIC_BASE_DOMAIN ?? 'localhost';
  const appPort = process.env.NEXT_PUBLIC_APP_PORT ?? '23000';

  const getLoginUrl = (slug: string): string => {
    const protocol = typeof window !== 'undefined' ? window.location.protocol : 'http:';
    const port =
      typeof window !== 'undefined' && window.location.port ? window.location.port : appPort;
    return buildTenantOriginUrl(slug, { protocol, baseDomain, port, path: '/login' });
  };

  const onSubmit = async (values: RegisterTenantValues) => {
    setFormError(null);
    try {
      const result = await registerMutation.mutateAsync(values);
      setCreatedTenant(result);
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  if (createdTenant) {
    const targetLoginUrl = getLoginUrl(createdTenant.slug);
    return (
      <div className="space-y-5 rounded-md border border-[var(--success-border)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Perusahaan berhasil didaftarkan
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)] leading-6">
              Ruang kerja <span className="font-semibold">{createdTenant.name}</span> siap dipakai
              dengan peran bawaan Owner, Manager, Staff, dan empat akun sistem awal.
            </p>
          </div>
        </div>
        <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]">
          Alamat ruang kerja:{' '}
          <span className="font-mono-code font-medium text-[var(--text-primary)]">
            {targetLoginUrl}
          </span>
        </div>
        <Button
          className="w-full justify-between"
          onClick={() => window.location.assign(targetLoginUrl)}
        >
          <span>Lanjut Masuk sebagai Pemilik</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError ? <Alert tone="error">{formError}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="tenantName">Nama Perusahaan</Label>
        <Input
          id="tenantName"
          placeholder="PT Nusantara Maju"
          {...register('tenantName', {
            onChange: (event) => {
              if (!slugEditedManually) {
                const raw = String((event.target as HTMLInputElement).value);
                setValue('tenantSlug', normalizeSlugInput(raw), { shouldValidate: false });
              }
            },
          })}
        />
        {errors.tenantName ? (
          <p className="text-xs text-[var(--danger)]">{errors.tenantName.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tenantSlug">Slug Subdomain Perusahaan</Label>
        <Input
          id="tenantSlug"
          placeholder="nusantara-maju"
          className="font-mono-code"
          {...register('tenantSlug', {
            onChange: (event) => {
              setSlugEditedManually(true);
              const raw = String((event.target as HTMLInputElement).value);
              setValue('tenantSlug', normalizeSlugInput(raw), { shouldValidate: false });
            },
          })}
        />
        <p className="font-mono-code text-xs text-[var(--text-muted)]">
          {slugValue ? `${slugValue}.${baseDomain}:${appPort}` : `slug.${baseDomain}:${appPort}`}
        </p>
        {errors.tenantSlug ? (
          <p className="text-xs text-[var(--danger)]">{errors.tenantSlug.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adminName">Nama Administrator Utama</Label>
        <Input id="adminName" placeholder="Budi Santoso" {...register('adminName')} />
        {errors.adminName ? (
          <p className="text-xs text-[var(--danger)]">{errors.adminName.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adminEmail">Surel Administrator</Label>
        <Input
          id="adminEmail"
          type="email"
          placeholder="pemilik@perusahaan.co.id"
          autoComplete="email"
          {...register('adminEmail')}
        />
        {errors.adminEmail ? (
          <p className="text-xs text-[var(--danger)]">{errors.adminEmail.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="adminPassword">Kata Sandi</Label>
        <Input
          id="adminPassword"
          type="password"
          placeholder="Minimal 8 karakter"
          autoComplete="new-password"
          {...register('adminPassword')}
        />
        {errors.adminPassword ? (
          <p className="text-xs text-[var(--danger)]">{errors.adminPassword.message}</p>
        ) : null}
      </div>

      <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Mendaftarkan...' : 'Buat Ruang Kerja Perusahaan'}
      </Button>

      <p className="text-center text-xs text-[var(--text-secondary)]">
        Sudah memiliki ruang kerja?{' '}
        <Link href="/" className="font-semibold text-[var(--accent-text)] underline">
          Kembali ke halaman masuk perusahaan
        </Link>
      </p>
    </form>
  );
}
