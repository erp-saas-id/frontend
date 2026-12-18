import { z } from 'zod';

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama pengguna minimal 2 karakter.')
    .max(120, 'Nama pengguna maksimal 120 karakter.'),
  email: z
    .string()
    .trim()
    .email('Masukkan alamat surel yang valid.')
    .max(254, 'Alamat surel maksimal 254 karakter.'),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .max(128, 'Kata sandi maksimal 128 karakter.'),
  roleIds: z.array(z.string().uuid()).min(1, 'Pilih minimal satu peran untuk pengguna.'),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama pengguna minimal 2 karakter.')
    .max(120, 'Nama pengguna maksimal 120 karakter.'),
  isActive: z.boolean(),
});

export type CreateUserValues = z.infer<typeof createUserSchema>;
export type UpdateUserValues = z.infer<typeof updateUserSchema>;
