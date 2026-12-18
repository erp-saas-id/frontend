'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRolesQuery } from '@/features/rbac/hooks';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { useCreateUserMutation } from '../hooks';
import { type CreateUserValues, createUserSchema } from '../schemas';

export function CreateUserDialog({
  open,
  onOpenChange,
  canLoadRoles,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canLoadRoles: boolean;
}) {
  const { notify } = useToast();
  const createMutation = useCreateUserMutation();
  const rolesQuery = useRolesQuery(1, 50, open && canLoadRoles);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { name: '', email: '', password: '', roleIds: [] },
  });

  const selectedRoles = watch('roleIds');

  useEffect(() => {
    if (open) {
      setFormError(null);
      reset({ name: '', email: '', password: '', roleIds: [] });
    }
  }, [open, reset]);

  const toggleRole = (roleId: string, checked: boolean) => {
    const next = checked
      ? [...new Set([...selectedRoles, roleId])]
      : selectedRoles.filter((id) => id !== roleId);
    setValue('roleIds', next, { shouldValidate: true });
  };

  const onSubmit = async (values: CreateUserValues) => {
    setFormError(null);
    try {
      await createMutation.mutateAsync(values);
      notify({ title: 'Pengguna berhasil ditambahkan', tone: 'success' });
      onOpenChange(false);
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Pengguna Perusahaan</DialogTitle>
          <DialogDescription>
            Buat akun anggota baru dan tentukan minimal satu peran akses awalnya.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="create-user-name">Nama Lengkap</Label>
            <Input id="create-user-name" placeholder="Siti Rahma" {...register('name')} />
            {errors.name ? (
              <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-email">Alamat Surel</Label>
            <Input
              id="create-user-email"
              type="email"
              placeholder="siti@perusahaan.co.id"
              {...register('email')}
            />
            {errors.email ? (
              <p className="text-xs text-[var(--danger)]">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-password">Kata Sandi Awal</Label>
            <Input
              id="create-user-password"
              type="password"
              placeholder="Minimal 8 karakter"
              {...register('password')}
            />
            {errors.password ? (
              <p className="text-xs text-[var(--danger)]">{errors.password.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>Peran Pengguna</Label>
            <div className="max-h-40 space-y-2 overflow-y-auto rounded border border-[var(--border-hairline)] p-3">
              {(rolesQuery.data?.items ?? []).map((role) => {
                const controlId = `create-user-role-${role.id}`;
                return (
                  <label
                    key={role.id}
                    htmlFor={controlId}
                    className="flex cursor-pointer items-center gap-2.5 text-sm"
                  >
                    <Checkbox
                      id={controlId}
                      checked={selectedRoles.includes(role.id)}
                      onCheckedChange={(val) => toggleRole(role.id, Boolean(val))}
                    />
                    <span>{role.name}</span>
                  </label>
                );
              })}
            </div>
            {errors.roleIds ? (
              <p className="text-xs text-[var(--danger)]">{errors.roleIds.message}</p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              variant="secondary"
              disabled={createMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Menyimpan...' : 'Simpan Pengguna'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
