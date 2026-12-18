'use client';

import { Trash2 } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field-error';
import { Input, SelectInput } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ProductItem } from '@/features/products/types';
import type { WarehouseItem } from '@/features/warehouses/types';
import { formatRupiah } from '@/lib/format/currency';
import type { CreateInvoiceFormValues } from '../schemas';

export function InvoiceItemRow({
  index,
  register,
  errors,
  products,
  warehouses,
  lineSubtotal,
  canRemove,
  onRemove,
}: {
  index: number;
  register: UseFormRegister<CreateInvoiceFormValues>;
  errors: FieldErrors<CreateInvoiceFormValues>;
  products: ProductItem[];
  warehouses: WarehouseItem[];
  lineSubtotal: number;
  canRemove: boolean;
  onRemove: () => void;
}) {
  const rowErr = errors.items?.[index];

  return (
    <div className="grid gap-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/30 p-3 lg:grid-cols-12 lg:items-end">
      <div className="space-y-1 lg:col-span-4">
        <Label htmlFor={`item-prod-${index}`}>Produk SKU</Label>
        <SelectInput id={`item-prod-${index}`} {...register(`items.${index}.productId`)}>
          <option value="">Pilih produk</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.sku} - {p.name} ({formatRupiah(p.sellingPrice)})
            </option>
          ))}
        </SelectInput>
        <FieldError message={rowErr?.productId?.message} />
      </div>

      <div className="space-y-1 lg:col-span-3">
        <Label htmlFor={`item-wh-${index}`}>Gudang</Label>
        <SelectInput id={`item-wh-${index}`} {...register(`items.${index}.warehouseId`)}>
          <option value="">Pilih gudang</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>
              {w.code} - {w.name}
            </option>
          ))}
        </SelectInput>
        <FieldError message={rowErr?.warehouseId?.message} />
      </div>

      <div className="space-y-1 lg:col-span-2">
        <Label htmlFor={`item-qty-${index}`}>Jumlah</Label>
        <Input
          id={`item-qty-${index}`}
          type="number"
          min={1}
          className="tabular-nums"
          {...register(`items.${index}.quantity`, { valueAsNumber: true })}
        />
        <FieldError message={rowErr?.quantity?.message} />
      </div>

      <div className="space-y-1 lg:col-span-2">
        <Label htmlFor={`item-price-${index}`}>Harga Satuan (Opsional)</Label>
        <Input
          id={`item-price-${index}`}
          type="number"
          min={0}
          placeholder="Harga produk"
          className="tabular-nums"
          {...register(`items.${index}.unitPriceInput`)}
        />
        <FieldError message={rowErr?.unitPriceInput?.message} />
      </div>

      <div className="flex items-center justify-between gap-2 lg:col-span-1 lg:flex-col lg:items-end">
        <span className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {formatRupiah(lineSubtotal)}
        </span>
        {canRemove ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Hapus baris item ${index + 1}`}
            onClick={onRemove}
          >
            <Trash2 className="h-4 w-4 text-[var(--danger)]" aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
