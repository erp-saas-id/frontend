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
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { useCreateRoleMutation, useUpdateRoleMutation } from '../hooks';
import { type RoleFormValues, roleFormSchema } from '../schemas';
import type { RoleSummary } from '../types';

export interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRole: RoleSummary | null;
}

export function RoleFormDialog({ open, onOpenChange, editingRole }: RoleFormDialogProps) {
  const { notify } = useToast();
  const createMutation = useCreateRoleMutation();
  const updateMutation = useUpdateRoleMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: { name: '', description: '' },
  });

  useEffect(() => {
    if (open) {
      setFormError(null);
      reset({
        name: editingRole?.name ?? '',
        description: editingRole?.description ?? '',
      });
    }
  }, [editingRole, open, reset]);

  const isPending = createMutation.isPending || updateMutation.isPending;

  const onSubmit = async (values: RoleFormValues) => {
    setFormError(null);
    try {
      if (editingRole) {
        await updateMutation.mutateAsync({ id: editingRole.id, dto: values });
        notify({ title: 'Peran berhasil diperbarui', tone: 'success' });
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          description: values.description,
          permissionIds: [],
        });
        notify({ title: 'Peran baru berhasil dibuat', tone: 'success' });
      }
      onOpenChange(false);
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingRole ? 'Ubah Peran' : 'Buat Peran Baru'}</DialogTitle>
          <DialogDescription>
            {editingRole
              ? 'Perbarui nama dan keterangan peran di ruang kerja perusahaan.'
              : 'Tambahkan peran kustom baru, lalu atur 38 hak aksesnya di halaman rincian peran.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="role-name">Nama Peran</Label>
            <Input
              id="role-name"
              placeholder="Kepala Gudang"
              disabled={Boolean(editingRole?.isSystem)}
              {...register('name')}
            />
            {editingRole?.isSystem ? (
              <p className="text-xs text-[var(--text-muted)]">
                Nama peran sistem bawaan dipertahankan agar identik pada kebijakan internal.
              </p>
            ) : null}
            {errors.name ? (
              <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="role-description">Deskripsi</Label>
            <Textarea
              id="role-description"
              placeholder="Mengelola gudang dan mutasi barang"
              {...register('description')}
            />
            {errors.description ? (
              <p className="text-xs text-[var(--danger)]">{errors.description.message}</p>
            ) : null}
          </div>

          <DialogFooter>
            <Button variant="secondary" disabled={isPending} onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Menyimpan...' : 'Simpan Peran'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
