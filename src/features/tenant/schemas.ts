import { z } from 'zod';

export const updateTenantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama perusahaan minimal 2 karakter.')
    .max(120, 'Nama perusahaan maksimal 120 karakter.'),
});

export type UpdateTenantValues = z.infer<typeof updateTenantSchema>;
