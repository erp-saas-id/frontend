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
import { FieldError } from '@/components/ui/field-error';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { useCreateProductMutation, useUpdateProductMutation } from '../hooks';
import { type ProductFormValues, productFormSchema } from '../schemas';
import type { ProductItem } from '../types';

export function ProductFormDialog({
  open,
  onOpenChange,
  editingProduct,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProduct: ProductItem | null;
}) {
  const { notify } = useToast();
  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      sku: '',
      name: '',
      description: '',
      purchasePrice: 0,
      sellingPrice: 0,
      minStock: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    if (open) {
      setFormError(null);
      reset({
        sku: editingProduct?.sku ?? '',
        name: editingProduct?.name ?? '',
        description: editingProduct?.description ?? '',
        purchasePrice: editingProduct?.purchasePrice ?? 0,
        sellingPrice: editingProduct?.sellingPrice ?? 0,
        minStock: editingProduct?.minStock ?? 0,
        isActive: editingProduct?.isActive ?? true,
      });
    }
  }, [editingProduct, open, reset]);

  const isPending = createMutation.isPending || updateMutation.isPending;
  const isActive = watch('isActive');

  const onSubmit = async (values: ProductFormValues) => {
    setFormError(null);
    const common = {
      name: values.name,
      description: values.description,
      purchasePrice: values.purchasePrice,
      sellingPrice: values.sellingPrice,
      minStock: values.minStock,
    };
    try {
      if (editingProduct) {
        await updateMutation.mutateAsync({
          id: editingProduct.id,
          dto: { ...common, isActive: values.isActive },
        });
        notify({ title: 'Data produk diperbarui', tone: 'success' });
      } else {
        await createMutation.mutateAsync({ sku: values.sku, ...common });
        notify({ title: 'Produk baru ditambahkan', tone: 'success' });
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
          <DialogTitle>{editingProduct ? 'Ubah Produk SKU' : 'Tambah Produk SKU'}</DialogTitle>
          <DialogDescription>
            Masukkan harga beli, harga jual dalam satuan Rupiah bulat, serta batas stok minimum.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-sku">Kode SKU</Label>
              <Input
                id="prod-sku"
                className="font-mono-code"
                disabled={Boolean(editingProduct)}
                placeholder="BRG-001"
                {...register('sku')}
              />
              <FieldError message={errors.sku?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-min">Stok Minimum</Label>
              <Input
                id="prod-min"
                type="number"
                className="tabular-nums"
                {...register('minStock', { valueAsNumber: true })}
              />
              <FieldError message={errors.minStock?.message} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-name">Nama Produk</Label>
            <Input id="prod-name" placeholder="Kertas A4 80gr" {...register('name')} />
            <FieldError message={errors.name?.message} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-buy">Harga Beli (Rp)</Label>
              <Input
                id="prod-buy"
                type="number"
                className="tabular-nums"
                {...register('purchasePrice', { valueAsNumber: true })}
              />
              <FieldError message={errors.purchasePrice?.message} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-sell">Harga Jual (Rp)</Label>
              <Input
                id="prod-sell"
                type="number"
                className="tabular-nums"
                {...register('sellingPrice', { valueAsNumber: true })}
              />
              <FieldError message={errors.sellingPrice?.message} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-desc">Keterangan</Label>
            <Textarea id="prod-desc" {...register('description')} />
          </div>

          {editingProduct ? (
            <div className="flex items-center justify-between rounded border border-[var(--border-hairline)] px-3 py-2">
              <Label htmlFor="prod-active">Status Produk Aktif</Label>
              <Switch
                id="prod-active"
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
              {isPending ? 'Menyimpan...' : 'Simpan Produk'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
