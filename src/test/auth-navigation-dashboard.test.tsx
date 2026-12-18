import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { filterNavigationByPermissions } from '@/components/layout/nav-config';
import { loginSchema, registerTenantSchema } from '@/features/auth/schemas';
import { DashboardOverview } from '@/features/tenant/components/dashboard-overview';
import { ALL_PERMISSION_CODES } from '@/lib/permissions/catalog';

const STAFF_PERMS = [
  'inventory:product:view',
  'inventory:warehouse:view',
  'inventory:stock:view',
  'inventory:stock:in',
  'inventory:stock:out',
  'accounting:account:view',
  'accounting:invoice:view',
  'accounting:invoice:create',
];

function renderWithQueryClient(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('Navigasi berbasis izin, dashboard multi-peran, dan skema auth', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('menyaring tautan sidebar sesuai 38 izin Owner vs 8 izin Staff', () => {
    const ownerGroups = filterNavigationByPermissions(ALL_PERMISSION_CODES);
    const ownerLinks = ownerGroups.flatMap((g) => g.items.map((item) => item.href));
    expect(ownerLinks).toHaveLength(12);
    expect(ownerLinks).toContain('/access/roles');
    expect(ownerLinks).toContain('/accounting/trial-balance');
    expect(ownerLinks).toContain('/audit-logs');

    const staffGroups = filterNavigationByPermissions(STAFF_PERMS);
    const staffLinks = staffGroups.flatMap((g) => g.items.map((item) => item.href));
    expect(staffLinks).toEqual([
      '/dashboard',
      '/inventory/products',
      '/inventory/warehouses',
      '/inventory/movements',
      '/sales/invoices',
      '/accounting/accounts',
    ]);
  });

  it('menahan query neraca saldo di dashboard ketika peran Staff tidak memiliki accounting:report:view', async () => {
    const calledUrls: string[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      calledUrls.push(url);
      if (url === '/api/v1/auth/me') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'u-staff',
              name: 'Staf Gudang',
              email: 'staff@acme.test',
              isActive: true,
              tenantId: 't-1',
              tenantSlug: 'acme',
              roles: ['Staff'],
              permissions: STAFF_PERMS,
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: [],
          meta: { page: 1, limit: 5, total: 0, totalPages: 0 },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    renderWithQueryClient(<DashboardOverview />);

    await waitFor(() => {
      expect(calledUrls).toContain('/api/v1/products?page=1&limit=5');
      expect(calledUrls).toContain('/api/v1/invoices?page=1&limit=5');
    });
    expect(calledUrls).not.toContain('/api/v1/reports/trial-balance');

    const productLink = await screen.findByRole('link', { name: 'Lihat Produk' });
    expect(productLink).toHaveAttribute('href', '/inventory/products');
    expect(screen.queryByRole('link', { name: 'Kelola Produk' })).toBeNull();
  });

  it('menampilkan tautan Kelola Produk pada dasbor ketika peran memegang izin tulis produk', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url === '/api/v1/auth/me') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'u-owner',
              name: 'Owner',
              email: 'owner@acme.test',
              isActive: true,
              tenantId: 't-1',
              tenantSlug: 'acme',
              roles: ['Owner'],
              permissions: [...ALL_PERMISSION_CODES],
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url === '/api/v1/reports/trial-balance') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              accounts: [],
              grandTotalDebit: 0,
              grandTotalCredit: 0,
              isBalanced: true,
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: [],
          meta: { page: 1, limit: 5, total: 0, totalPages: 0 },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    renderWithQueryClient(<DashboardOverview />);

    const productLink = await screen.findByRole('link', { name: 'Kelola Produk' });
    expect(productLink).toHaveAttribute('href', '/inventory/products');
    expect(screen.queryByRole('link', { name: 'Lihat Produk' })).toBeNull();
  });

  it('memvalidasi registrasi tenant termasuk penolakan slug tercadang serta login', () => {
    const invalidSlug = registerTenantSchema.safeParse({
      tenantName: 'PT Api',
      tenantSlug: 'api',
      adminName: 'Admin',
      adminEmail: 'admin@api.test',
      adminPassword: 'Password123',
    });
    expect(invalidSlug.success).toBe(false);

    const validLogin = loginSchema.safeParse({
      email: 'owner@acme.test',
      password: 'Password123',
    });
    expect(validLogin.success).toBe(true);
  });
});
