'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { buildApexOriginUrl } from '@/lib/tenant/resolve-host';
import { useLoginMutation } from '../hooks';
import { type LoginValues, loginSchema } from '../schemas';

export interface LoginFormProps {
  tenantSlug: string;
}

export function LoginForm({ tenantSlug }: LoginFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const apexUrl = buildApexOriginUrl({
    baseDomain: process.env.NEXT_PUBLIC_BASE_DOMAIN ?? 'localhost',
    port: process.env.NEXT_PUBLIC_APP_PORT ?? '23000',
    path: '/',
  });

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      await loginMutation.mutateAsync(values);
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError ? <Alert tone="error">{formError}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="login-email">Alamat Surel</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="nama@perusahaan.co.id"
          {...register('email')}
        />
        {errors.email ? (
          <p className="text-xs text-[var(--danger)]">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="login-password">Kata Sandi</Label>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan kata sandi"
          {...register('password')}
        />
        {errors.password ? (
          <p className="text-xs text-[var(--danger)]">{errors.password.message}</p>
        ) : null}
      </div>

      <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Memeriksa kredensial...' : `Masuk ke ${tenantSlug}`}
      </Button>

      <div className="border-t border-[var(--border-hairline)] pt-3 text-center text-xs text-[var(--text-secondary)]">
        Bukan perusahaan Anda?{' '}
        <a href={apexUrl} className="font-semibold text-[var(--accent-text)] underline">
          Ganti subdomain perusahaan
        </a>
      </div>
    </form>
  );
}
