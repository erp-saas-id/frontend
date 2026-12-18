import { z } from 'zod';

const nonNegativeInt = (label: string) =>
  z
    .number({ message: `${label} wajib berupa angka.` })
    .int(`${label} harus bilangan bulat.`)
    .min(0, `${label} minimal 0.`);

export const productFormSchema = z.object({
  sku: z.string().trim().min(1, 'SKU minimal 1 karakter.').max(50, 'SKU maksimal 50 karakter.'),
  name: z
    .string()
    .trim()
    .min(2, 'Nama produk minimal 2 karakter.')
    .max(120, 'Nama produk maksimal 120 karakter.'),
  description: z.string().trim().max(500, 'Deskripsi maksimal 500 karakter.'),
  purchasePrice: nonNegativeInt('Harga beli'),
  sellingPrice: nonNegativeInt('Harga jual'),
  minStock: nonNegativeInt('Batas stok minimum'),
  isActive: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
