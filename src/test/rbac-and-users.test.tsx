import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/components/providers/toast-context';
import { RolePermissionMatrix } from '@/features/rbac/components/role-permission-matrix';
import type { PermissionItem } from '@/features/rbac/types';
import { groupPermissionsByModule } from '@/features/rbac/utils';
import { UserRolesDialog } from '@/features/users/components/user-roles-dialog';
import { UsersTable } from '@/features/users/components/users-table';
import { ALL_PERMISSION_CODES, OWNER_PROTECTED_RBAC_PERMISSIONS } from '@/lib/permissions/catalog';

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>{ui}</ToastProvider>
    </QueryClientProvider>,
  );
}

const FULL_CATALOG: PermissionItem[] = ALL_PERMISSION_CODES.map((code, idx) => {
  const [mod = '', resource = '', action = ''] = code.split(':');
  return {
    id: `00000000-0000-4000-8000-${String(idx + 1).padStart(12, '0')}`,
    code,
    module: mod,
    resource,
    action,
    description: `Izin ${code}`,
  };
});

describe('Manajemen RBAC 38 izin dan proteksi Owner terakhir', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mengelompokkan seluruh 38 izin atomik ke dalam 5 modul berurutan', () => {
    const groups = groupPermissionsByModule(FULL_CATALOG);
    expect(groups.map((g) => g.module)).toEqual([
      'tenant',
      'rbac',
      'inventory',
      'accounting',
      'audit',
    ]);
    const total = groups.reduce((sum, group) => sum + group.items.length, 0);
    expect(total).toBe(38);
  });

  it('mengunci 13 izin RBAC terproteksi ketika membuka peran sistem Owner', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url === '/api/v1/auth/me') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'u-1',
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
      if (url === '/api/v1/roles/role-owner') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'role-owner',
              name: 'Owner',
              description: 'Pemilik sistem',
              isSystem: true,
              createdAt: '2026-12-19T00:00:00.000Z',
              updatedAt: '2026-12-19T00:00:00.000Z',
              permissions: FULL_CATALOG,
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ success: true, data: FULL_CATALOG }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    renderWithQuery(<RolePermissionMatrix roleId="role-owner" />);

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: 'rbac:role:update' })).toBeInTheDocument();
    });

    for (const protectedCode of OWNER_PROTECTED_RBAC_PERMISSIONS) {
      expect(screen.getByRole('checkbox', { name: protectedCode })).toBeDisabled();
    }
    expect(screen.getByRole('checkbox', { name: 'inventory:product:create' })).not.toBeDisabled();
  });

  it('menampilkan pesan galat konflik 409 saat melepas peran Owner aktif terakhir', async () => {
    const ownerRoleId = '11111111-1111-4111-8111-111111111111';
    const staffRoleId = '22222222-2222-4222-8222-222222222222';

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === '/api/v1/auth/me') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'u-1',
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
      if (url.startsWith('/api/v1/roles?')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              { id: ownerRoleId, name: 'Owner', description: '', isSystem: true },
              { id: staffRoleId, name: 'Staff', description: '', isSystem: true },
            ],
            meta: { page: 1, limit: 50, total: 2, totalPages: 1 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url === '/api/v1/users/u-1/roles' && init?.method === 'PUT') {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Tidak dapat melepas role Owner aktif terakhir.',
            errors: null,
            timestamp: '2026-12-19T00:00:00.000Z',
            path: url,
          }),
          { status: 409, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ success: true, data: {} }), { status: 200 });
    });

    renderWithQuery(
      <UserRolesDialog
        user={{
          id: 'u-1',
          name: 'Owner Satu',
          email: 'owner@acme.test',
          isActive: true,
          roles: [{ id: ownerRoleId, name: 'Owner', isSystem: true }],
          createdAt: '2026-12-19T00:00:00.000Z',
          updatedAt: '2026-12-19T00:00:00.000Z',
        }}
        onOpenChange={() => undefined}
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: 'Staff' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('checkbox', { name: 'Staff' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Owner' }));
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Peran' }));

    await waitFor(() => {
      expect(
        screen.getByText('Tidak dapat melepas role Owner aktif terakhir.'),
      ).toBeInTheDocument();
    });
  });

  it('menampilkan galat 409 inline di dalam ConfirmDialog saat menghapus Owner terakhir dan mereset galat saat dibuka ulang', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      const method = init?.method ?? 'GET';
      if (url === '/api/v1/auth/me') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'u-1',
              name: 'Budi Santoso',
              email: 'owner@nusantara-uji.id',
              isActive: true,
              tenantId: 't-1',
              tenantSlug: 'nusantara-uji-01',
              roles: ['Owner'],
              permissions: [...ALL_PERMISSION_CODES],
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.startsWith('/api/v1/users?')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                id: 'u-1',
                name: 'Budi Santoso',
                email: 'owner@nusantara-uji.id',
                isActive: true,
                roles: [{ id: 'role-owner', name: 'Owner', isSystem: true }],
                createdAt: '2026-12-19T00:00:00.000Z',
                updatedAt: '2026-12-19T00:00:00.000Z',
              },
            ],
            meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url === '/api/v1/users/u-1' && method === 'DELETE') {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Tidak dapat menghapus Owner terakhir pada tenant.',
            errors: null,
            timestamp: '2026-12-19T00:00:00.000Z',
            path: url,
          }),
          { status: 409, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: [],
          meta: { page: 1, limit: 50, total: 0, totalPages: 0 },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    renderWithQuery(<UsersTable />);

    const deleteTrigger = await screen.findByRole('button', {
      name: 'Hapus pengguna Budi Santoso',
    });
    fireEvent.click(deleteTrigger);

    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hapus Pengguna' }));

    await waitFor(() => {
      const alertBanner = within(screen.getByRole('dialog')).getByRole('alert');
      expect(alertBanner).toHaveTextContent('Tidak dapat menghapus Owner terakhir pada tenant.');
    });
    expect(screen.queryByText('Gagal menghapus pengguna')).toBeNull();

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Batal' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Hapus pengguna Budi Santoso' }));
    const reopenedDialog = await screen.findByRole('dialog');
    expect(within(reopenedDialog).queryByRole('alert')).toBeNull();
  });
});
