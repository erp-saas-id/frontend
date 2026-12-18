import { z } from 'zod';

export const warehouseFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Kode gudang minimal 1 karakter.')
    .max(30, 'Kode gudang maksimal 30 karakter.'),
  name: z
    .string()
    .trim()
    .min(2, 'Nama gudang minimal 2 karakter.')
    .max(120, 'Nama gudang maksimal 120 karakter.'),
  address: z.string().trim().max(300, 'Alamat maksimal 300 karakter.'),
  isActive: z.boolean(),
});

export type WarehouseFormValues = z.infer<typeof warehouseFormSchema>;
