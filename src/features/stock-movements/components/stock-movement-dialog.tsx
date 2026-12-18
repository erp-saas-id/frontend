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
import { Input, SelectInput, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ProductItem } from '@/features/products/types';
import type { WarehouseItem } from '@/features/warehouses/types';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { useCreateStockMovementMutation } from '../hooks';
import { type CreateStockMovementValues, createStockMovementSchema } from '../schemas';
import type { MovementType } from '../types';
import { buildStockMovementPayload, MOVEMENT_TYPE_LABELS } from '../utils';

export function StockMovementDialog({
  open,
  onOpenChange,
  allowedTypes,
  products,
  warehouses,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allowedTypes: MovementType[];
  products: ProductItem[];
  warehouses: WarehouseItem[];
}) {
  const { notify } = useToast();
  const createMutation = useCreateStockMovementMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const defaultType = allowedTypes[0] ?? 'in';

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors },
  } = useForm<CreateStockMovementValues>({
    resolver: zodResolver(createStockMovementSchema),
    defaultValues: {
      movementType: defaultType,
      productId: '',
      sourceWarehouseId: '',
      targetWarehouseId: '',
      quantityDelta: 1,
      notes: '',
    },
  });

  useEffect(() => {
    if (open) {
      setFormError(null);
      reset({
        movementType: allowedTypes[0] ?? 'in',
        productId: products[0]?.id ?? '',
        sourceWarehouseId: warehouses[0]?.id ?? '',
        targetWarehouseId: warehouses[1]?.id ?? warehouses[0]?.id ?? '',
        quantityDelta: 1,
        notes: '',
      });
    }
  }, [allowedTypes, open, products, reset, warehouses]);

  const movementType = watch('movementType');
  const needsSource = movementType === 'out' || movementType === 'transfer';
  const needsTarget =
    movementType === 'in' || movementType === 'transfer' || movementType === 'adjust';

  const onSubmit = async (values: CreateStockMovementValues) => {
    setFormError(null);
    try {
      await createMutation.mutateAsync(buildStockMovementPayload(values));
      notify({ title: 'Mutasi stok berhasil dicatat', tone: 'success' });
      onOpenChange(false);
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Catat Mutasi Stok</DialogTitle>
          <DialogDescription>
            Jenis mutasi yang tersedia menyesuaikan hak akses atomik akun Anda.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="sm-type">Jenis Mutasi</Label>
            <SelectInput id="sm-type" {...register('movementType')}>
              {allowedTypes.map((kind) => (
                <option key={kind} value={kind}>
                  {MOVEMENT_TYPE_LABELS[kind]}
                </option>
              ))}
            </SelectInput>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sm-product">Produk SKU</Label>
            <SelectInput id="sm-product" {...register('productId')}>
              <option value="">Pilih produk</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} - {p.name}
                </option>
              ))}
            </SelectInput>
            <FieldError message={errors.productId?.message} />
          </div>

          {needsSource ? (
            <div className="space-y-1.5">
              <Label htmlFor="sm-source">Gudang Asal</Label>
              <SelectInput id="sm-source" {...register('sourceWarehouseId')}>
                <option value="">Pilih gudang asal</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} - {w.name}
                  </option>
                ))}
              </SelectInput>
              <FieldError message={errors.sourceWarehouseId?.message} />
            </div>
          ) : null}

          {needsTarget ? (
            <div className="space-y-1.5">
              <Label htmlFor="sm-target">Gudang Tujuan</Label>
              <SelectInput id="sm-target" {...register('targetWarehouseId')}>
                <option value="">Pilih gudang tujuan</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} - {w.name}
                  </option>
                ))}
              </SelectInput>
              <FieldError message={errors.targetWarehouseId?.message} />
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="sm-qty">
              {movementType === 'adjust' ? 'Selisih Penyesuaian (+/-)' : 'Jumlah Kuantitas'}
            </Label>
            <Input
              id="sm-qty"
              type="number"
              className="tabular-nums"
              {...register('quantityDelta', { valueAsNumber: true })}
            />
            <FieldError message={errors.quantityDelta?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sm-notes">Catatan</Label>
            <Textarea id="sm-notes" {...register('notes')} />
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
              {createMutation.isPending ? 'Menyimpan...' : 'Simpan Mutasi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
