import { z } from 'zod';

export const roleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama peran minimal 2 karakter.')
    .max(50, 'Nama peran maksimal 50 karakter.'),
  description: z.string().trim().max(200, 'Deskripsi maksimal 200 karakter.'),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
