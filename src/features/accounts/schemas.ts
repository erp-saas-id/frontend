import { z } from 'zod';
import type { AccountType } from './types';

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  asset: 'Aset',
  liability: 'Kewajiban',
  equity: 'Ekuitas',
  revenue: 'Pendapatan',
  expense: 'Beban',
};

export const accountFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Kode akun minimal 1 karakter.')
    .max(30, 'Kode akun maksimal 30 karakter.'),
  name: z
    .string()
    .trim()
    .min(2, 'Nama akun minimal 2 karakter.')
    .max(120, 'Nama akun maksimal 120 karakter.'),
  accountType: z.enum(['asset', 'liability', 'equity', 'revenue', 'expense']),
  isActive: z.boolean(),
});

export type AccountFormValues = z.infer<typeof accountFormSchema>;
