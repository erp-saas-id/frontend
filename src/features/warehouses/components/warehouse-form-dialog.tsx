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
import { Switch } from '@/components/ui/switch';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { useCreateWarehouseMutation, useUpdateWarehouseMutation } from '../hooks';
import { type WarehouseFormValues, warehouseFormSchema } from '../schemas';
import type { WarehouseItem } from '../types';

export function WarehouseFormDialog({
  open,
  onOpenChange,
  editingWarehouse,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingWarehouse: WarehouseItem | null;
}) {
  const { notify } = useToast();
  const createMutation = useCreateWarehouseMutation();
  const updateMutation = useUpdateWarehouseMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseFormSchema),
    defaultValues: { code: '', name: '', address: '', isActive: true },
  });

  useEffect(() => {
    if (open) {
      setFormError(null);
      reset({
        code: editingWarehouse?.code ?? '',
        name: editingWarehouse?.name ?? '',
        address: editingWarehouse?.address ?? '',
        isActive: editingWarehouse?.isActive ?? true,
      });
    }
  }, [editingWarehouse, open, reset]);

  const isPending = createMutation.isPending || updateMutation.isPending;
  const isActive = watch('isActive');

  const onSubmit = async (values: WarehouseFormValues) => {
    setFormError(null);
    try {
      if (editingWarehouse) {
        await updateMutation.mutateAsync({
          id: editingWarehouse.id,
          dto: { name: values.name, address: values.address, isActive: values.isActive },
        });
        notify({ title: 'Data gudang diperbarui', tone: 'success' });
      } else {
        await createMutation.mutateAsync({
          code: values.code,
          name: values.name,
          address: values.address,
        });
        notify({ title: 'Gudang baru ditambahkan', tone: 'success' });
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
          <DialogTitle>{editingWarehouse ? 'Ubah Gudang' : 'Tambah Gudang'}</DialogTitle>
          <DialogDescription>
            Kode gudang unik dipakai untuk pelacakan posisi stok dan transfer antar lokasi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="wh-code">Kode Gudang</Label>
            <Input
              id="wh-code"
              className="font-mono-code"
              disabled={Boolean(editingWarehouse)}
              placeholder="GDG-UTAMA"
              {...register('code')}
            />
            {errors.code ? (
              <p className="text-xs text-[var(--danger)]">{errors.code.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wh-name">Nama Gudang</Label>
            <Input id="wh-name" placeholder="Gudang Utama Jakarta" {...register('name')} />
            {errors.name ? (
              <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="wh-address">Alamat Lokasi</Label>
            <Textarea id="wh-address" {...register('address')} />
          </div>

          {editingWarehouse ? (
            <div className="flex items-center justify-between rounded border border-[var(--border-hairline)] px-3 py-2">
              <Label htmlFor="wh-active">Status Gudang Aktif</Label>
              <Switch
                id="wh-active"
                checked={isActive}
                onCheckedChange={(val) => setValue('isActive', val)}
              />
            </div>
          ) : null}

          <DialogFooter>
            <Button variant="secondary" disabled={isPending} onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Menyimpan...' : 'Simpan Gudang'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
