import { z } from 'zod';

export const createInvoiceItemSchema = z.object({
  productId: z.string().uuid('Pilih produk.'),
  warehouseId: z.string().uuid('Pilih gudang.'),
  quantity: z
    .number({ message: 'Kuantitas wajib berupa angka.' })
    .int('Kuantitas harus bilangan bulat.')
    .min(1, 'Kuantitas minimal 1.'),
  unitPriceInput: z.string(),
});

export const createInvoiceSchema = z.object({
  invoiceNumber: z.string().trim().max(50, 'Nomor faktur maksimal 50 karakter.'),
  customerName: z
    .string()
    .trim()
    .min(2, 'Nama pelanggan minimal 2 karakter.')
    .max(120, 'Nama pelanggan maksimal 120 karakter.'),
  paymentMethod: z.enum(['cash', 'credit']),
  notes: z.string().trim().max(500, 'Catatan maksimal 500 karakter.'),
  items: z.array(createInvoiceItemSchema).min(1, 'Faktur wajib memuat minimal 1 item.'),
});

export type CreateInvoiceFormValues = z.infer<typeof createInvoiceSchema>;
