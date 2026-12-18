'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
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
import { Switch } from '@/components/ui/switch';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { useUpdateUserMutation } from '../hooks';
import { type UpdateUserValues, updateUserSchema } from '../schemas';
import type { UserItem } from '../types';

export function EditUserDialog({
  user,
  onOpenChange,
}: {
  user: UserItem | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { notify } = useToast();
  const updateMutation = useUpdateUserMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<UpdateUserValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: { name: '', isActive: true },
  });

  useEffect(() => {
    if (user) {
      setFormError(null);
      reset({ name: user.name, isActive: user.isActive });
    }
  }, [reset, user]);

  const isActiveValue = watch('isActive');

  const onSubmit = async (values: UpdateUserValues) => {
    if (!user) {
      return;
    }
    setFormError(null);
    try {
      await updateMutation.mutateAsync({ id: user.id, dto: values });
      notify({ title: 'Data pengguna diperbarui', tone: 'success' });
      onOpenChange(false);
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <Dialog open={Boolean(user)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ubah Profil Pengguna</DialogTitle>
          <DialogDescription>
            Perbarui nama atau status aktif untuk{' '}
            <span className="font-mono-code">{user?.email}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="edit-user-name">Nama Pengguna</Label>
            <Input id="edit-user-name" {...register('name')} />
            {errors.name ? (
              <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="flex items-center justify-between rounded border border-[var(--border-hairline)] px-3 py-2.5">
            <div>
              <Label htmlFor="edit-user-active">Status Akun Aktif</Label>
              <p className="text-xs text-[var(--text-secondary)]">
                Penonaktifan Owner aktif terakhir akan ditolak sistem.
              </p>
            </div>
            <Switch
              id="edit-user-active"
              checked={isActiveValue}
              onCheckedChange={(checked) => setValue('isActive', checked)}
            />
          </div>

          <DialogFooter>
            <Button
              variant="secondary"
              disabled={updateMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
