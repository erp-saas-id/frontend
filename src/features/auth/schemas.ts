import { z } from 'zod';
import { isValidTenantSlug } from '@/lib/tenant/resolve-host';

export const registerTenantSchema = z.object({
  tenantName: z
    .string()
    .trim()
    .min(2, 'Nama perusahaan minimal 2 karakter.')
    .max(120, 'Nama perusahaan maksimal 120 karakter.'),
  tenantSlug: z.string().trim().toLowerCase().refine(isValidTenantSlug, {
    message:
      'Slug subdomain harus 2-63 huruf kecil, angka, atau tanda hubung, serta bukan nama tercadang.',
  }),
  adminName: z
    .string()
    .trim()
    .min(2, 'Nama administrator minimal 2 karakter.')
    .max(120, 'Nama administrator maksimal 120 karakter.'),
  adminEmail: z
    .string()
    .trim()
    .email('Format alamat surel tidak valid.')
    .max(254, 'Alamat surel maksimal 254 karakter.'),
  adminPassword: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .max(128, 'Kata sandi maksimal 128 karakter.'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Masukkan alamat surel yang valid.'),
  password: z
    .string()
    .min(1, 'Kata sandi wajib diisi.')
    .max(128, 'Kata sandi maksimal 128 karakter.'),
});

export const workspaceSlugSchema = z.object({
  slug: z.string().trim().toLowerCase().refine(isValidTenantSlug, {
    message: 'Masukkan slug subdomain perusahaan yang valid (2-63 karakter).',
  }),
});

export type RegisterTenantValues = z.infer<typeof registerTenantSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type WorkspaceSlugValues = z.infer<typeof workspaceSlugSchema>;
