'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FieldError } from '@/components/ui/field-error';
import { Input, SelectInput, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSessionQuery } from '@/features/auth/hooks';
import { useProductsQuery } from '@/features/products/hooks';
import { useWarehousesQuery } from '@/features/warehouses/hooks';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { formatRupiah } from '@/lib/format/currency';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useCreateInvoiceMutation } from '../hooks';
import { type CreateInvoiceFormValues, createInvoiceSchema } from '../schemas';
import { buildCreateInvoicePayload, calculateInvoicePreview } from '../utils';
import { InvoiceItemRow } from './invoice-item-row';

export function InvoiceCreateForm() {
  const router = useRouter();
  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];
  const canCreate = hasAllPermissions(perms, ['accounting:invoice:create']);
  const canViewProducts = hasAllPermissions(perms, ['inventory:product:view']);
  const canViewWarehouses = hasAllPermissions(perms, ['inventory:warehouse:view']);

  const productsQuery = useProductsQuery({ page: 1, limit: 100, isActive: true }, canViewProducts);
  const warehousesQuery = useWarehousesQuery(1, 100, canViewWarehouses);
  const createMutation = useCreateInvoiceMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<CreateInvoiceFormValues>({
    resolver: zodResolver(createInvoiceSchema),
    defaultValues: {
      invoiceNumber: '',
      customerName: '',
      paymentMethod: 'cash',
      notes: '',
      items: [{ productId: '', warehouseId: '', quantity: 1, unitPriceInput: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  if (!canCreate) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin{' '}
        <span className="font-mono-code">accounting:invoice:create</span>.
      </Alert>
    );
  }

  const products = productsQuery.data?.items ?? [];
  const warehouses = (warehousesQuery.data?.items ?? []).filter((w) => w.isActive);
  const productsById = new Map(products.map((p) => [p.id, p]));
  const watchedItems = watch('items');
  const paymentMethod = watch('paymentMethod');
  const preview = calculateInvoicePreview(watchedItems, productsById);

  const onSubmit = async (values: CreateInvoiceFormValues) => {
    setFormError(null);
    try {
      const created = await createMutation.mutateAsync(buildCreateInvoicePayload(values));
      notify({ title: `Faktur ${created.invoiceNumber} berhasil diterbitkan`, tone: 'success' });
      router.push(`/sales/invoices/${created.id}`);
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div>
        <Link
          href="/sales/invoices"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Kembali ke Daftar Faktur
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Buat Faktur Penjualan
        </h1>
      </div>

      {formError ? <Alert tone="error">{formError}</Alert> : null}

      <Card>
        <CardHeader>
          <CardTitle>Informasi Faktur & Pencatatan Jurnal</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="inv-customer">Nama Pelanggan</Label>
            <Input
              id="inv-customer"
              placeholder="PT Pelanggan Nusantara"
              {...register('customerName')}
            />
            <FieldError message={errors.customerName?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inv-number">Nomor Faktur (Opsional)</Label>
            <Input
              id="inv-number"
              className="font-mono-code"
              placeholder="Otomatis bila kosong"
              {...register('invoiceNumber')}
            />
            <FieldError message={errors.invoiceNumber?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inv-method">Metode Pembayaran</Label>
            <SelectInput id="inv-method" {...register('paymentMethod')}>
              <option value="cash">Tunai</option>
              <option value="credit">Kredit</option>
            </SelectInput>
            <p className="text-xs text-[var(--text-secondary)]">
              {paymentMethod === 'cash'
                ? 'Otomatis menjurnal Debit 1001 Kas dan Kredit 4001 Pendapatan.'
                : 'Otomatis menjurnal Debit 1002 Piutang Usaha dan Kredit 4001 Pendapatan.'}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inv-notes">Catatan Faktur</Label>
            <Textarea id="inv-notes" className="min-h-11" {...register('notes')} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Baris Barang Terjual</CardTitle>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              append({ productId: '', warehouseId: '', quantity: 1, unitPriceInput: '' })
            }
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Tambah Baris
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {fields.map((field, idx) => (
            <InvoiceItemRow
              key={field.id}
              index={idx}
              register={register}
              errors={errors}
              products={products}
              warehouses={warehouses}
              lineSubtotal={preview.lineSubtotals[idx] ?? 0}
              canRemove={fields.length > 1}
              onRemove={() => remove(idx)}
            />
          ))}

          <div className="flex flex-col items-end justify-between gap-3 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center">
            <div className="text-sm">
              <span className="text-[var(--text-secondary)]">Pratinjau Total: </span>
              <span className="text-lg font-semibold tabular-nums text-[var(--text-primary)]">
                {formatRupiah(preview.totalAmount)}
              </span>
            </div>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Menerbitkan...' : 'Terbitkan Faktur'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
