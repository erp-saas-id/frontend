'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useSessionQuery } from '@/features/auth/hooks';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { formatTanggalWaktu } from '@/lib/format/date';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useTenantProfileQuery, useUpdateTenantMutation } from '../hooks';
import { type UpdateTenantValues, updateTenantSchema } from '../schemas';

export function TenantProfileForm() {
  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const permissions = me?.permissions ?? [];
  const canView = hasAllPermissions(permissions, ['tenant:profile:view']);
  const canEdit = hasAllPermissions(permissions, ['tenant:profile:update']);

  const profileQuery = useTenantProfileQuery(canView);
  const updateMutation = useUpdateTenantMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<UpdateTenantValues>({
    resolver: zodResolver(updateTenantSchema),
    defaultValues: { name: '' },
  });

  useEffect(() => {
    if (profileQuery.data) {
      reset({ name: profileQuery.data.name });
    }
  }, [profileQuery.data, reset]);

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin <span className="font-mono-code">tenant:profile:view</span>{' '}
        untuk melihat profil perusahaan.
      </Alert>
    );
  }

  if (profileQuery.isLoading) {
    return <Skeleton className="h-56 w-full" />;
  }

  if (!profileQuery.data) {
    return <Alert tone="error">Gagal memuat informasi profil perusahaan.</Alert>;
  }

  const profile = profileQuery.data;

  const onSubmit = async (values: UpdateTenantValues) => {
    setFormError(null);
    try {
      await updateMutation.mutateAsync(values);
      notify({ title: 'Profil perusahaan diperbarui', tone: 'success' });
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle>Identitas Organisasi</CardTitle>
        <Badge tone={profile.isActive ? 'success' : 'danger'}>
          {profile.isActive ? 'Aktif' : 'Nonaktif'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-5">
        {formError ? <Alert tone="error">{formError}</Alert> : null}

        <dl className="grid gap-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 p-3.5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Slug Subdomain</dt>
            <dd className="mt-0.5 font-mono-code font-medium text-[var(--text-primary)]">
              {profile.slug}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[var(--text-muted)]">Terdaftar Pada</dt>
            <dd className="mt-0.5 text-[var(--text-primary)]">
              {formatTanggalWaktu(profile.createdAt)}
            </dd>
          </div>
        </dl>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="tenant-profile-name">Nama Perusahaan</Label>
            <Input id="tenant-profile-name" disabled={!canEdit} {...register('name')} />
            {errors.name ? (
              <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
            ) : null}
          </div>

          {canEdit ? (
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Menyimpan...' : 'Simpan Nama Perusahaan'}
            </Button>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              Mode baca saja. Diperlukan izin{' '}
              <span className="font-mono-code">tenant:profile:update</span> untuk mengubah nama
              perusahaan.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
