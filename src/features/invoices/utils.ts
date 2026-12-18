import type { ProductItem } from '@/features/products/types';
import { parseIntegerInput } from '@/lib/format/currency';
import type { CreateInvoiceFormValues } from './schemas';
import type { CreateInvoiceDto, PaymentMethod } from './types';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai (Debit 1001 Kas)',
  credit: 'Kredit (Debit 1002 Piutang Usaha)',
};

export const INVOICE_STATUS_LABELS: Record<string, string> = {
  issued: 'Diterbitkan',
  voided: 'Dibatalkan (Void)',
};

export function calculateInvoicePreview(
  items: CreateInvoiceFormValues['items'],
  productsById: ReadonlyMap<string, ProductItem>,
): { lineSubtotals: number[]; totalAmount: number } {
  const lineSubtotals = items.map((item) => {
    const qty = Number.isFinite(item.quantity) ? Math.max(0, Math.trunc(item.quantity)) : 0;
    const customPrice = parseIntegerInput(item.unitPriceInput);
    const unitPrice =
      customPrice !== null && customPrice >= 0
        ? customPrice
        : (productsById.get(item.productId)?.sellingPrice ?? 0);
    return qty * unitPrice;
  });

  const totalAmount = lineSubtotals.reduce((sum, subtotal) => sum + subtotal, 0);
  return { lineSubtotals, totalAmount };
}

export function buildCreateInvoicePayload(values: CreateInvoiceFormValues): CreateInvoiceDto {
  const trimmedNumber = values.invoiceNumber.trim();
  return {
    invoiceNumber: trimmedNumber ? trimmedNumber : undefined,
    customerName: values.customerName.trim(),
    paymentMethod: values.paymentMethod,
    notes: values.notes.trim(),
    items: values.items.map((item) => {
      const parsedPrice = parseIntegerInput(item.unitPriceInput);
      return {
        productId: item.productId,
        warehouseId: item.warehouseId,
        quantity: Math.trunc(item.quantity),
        unitPrice: parsedPrice !== null && parsedPrice >= 0 ? parsedPrice : undefined,
      };
    }),
  };
}
