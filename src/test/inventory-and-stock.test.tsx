import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StockMovementsTable } from '@/features/stock-movements/components/stock-movements-table';
import { createStockMovementSchema } from '@/features/stock-movements/schemas';
import {
  buildStockMovementPayload,
  filterMovementTypesByPermissions,
} from '@/features/stock-movements/utils';
import { WarehouseStocksTable } from '@/features/warehouses/components/warehouse-stocks-table';
import { ALL_PERMISSION_CODES } from '@/lib/permissions/catalog';

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const PRODUCT_ID = '11111111-1111-4111-8111-111111111111';
const WH_A = '22222222-2222-4222-8222-222222222222';
const WH_B = '33333333-3333-4333-8333-333333333333';

describe('Modul inventaris, stok menipis, dan mutasi stok kondisional', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('menyaring opsi jenis mutasi stok sesuai izin atomik dan memvalidasi aturan gudang', () => {
    expect(
      filterMovementTypesByPermissions([
        'inventory:stock:view',
        'inventory:stock:in',
        'inventory:stock:out',
      ]),
    ).toEqual(['in', 'out']);

    expect(
      createStockMovementSchema.safeParse({
        movementType: 'adjust',
        productId: PRODUCT_ID,
        targetWarehouseId: WH_A,
        quantityDelta: -3,
        notes: 'Susut gudang',
      }).success,
    ).toBe(true);

    expect(
      createStockMovementSchema.safeParse({
        movementType: 'in',
        productId: PRODUCT_ID,
        targetWarehouseId: WH_A,
        quantityDelta: -1,
        notes: '',
      }).success,
    ).toBe(false);

    expect(
      createStockMovementSchema.safeParse({
        movementType: 'transfer',
        productId: PRODUCT_ID,
        sourceWarehouseId: WH_A,
        targetWarehouseId: WH_A,
        quantityDelta: 5,
        notes: '',
      }).success,
    ).toBe(false);

    expect(
      buildStockMovementPayload({
        movementType: 'out',
        productId: PRODUCT_ID,
        sourceWarehouseId: WH_A,
        targetWarehouseId: WH_B,
        quantityDelta: 4,
        notes: ' Pengambilan ',
      }),
    ).toEqual({
      movementType: 'out',
      productId: PRODUCT_ID,
      sourceWarehouseId: WH_A,
      quantityDelta: 4,
      notes: 'Pengambilan',
    });
  });

  it('menampilkan penanda Stok Menipis ketika isLowStock bernilai true', async () => {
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
      if (url.includes('/stocks')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                productId: PRODUCT_ID,
                sku: 'SKU-KRITIS',
                productName: 'Tinta Printer',
                quantity: 1,
                minStock: 5,
                isLowStock: true,
                updatedAt: '2026-12-19T00:00:00.000Z',
              },
            ],
            meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            id: WH_A,
            code: 'GDG-01',
            name: 'Gudang Utama',
            address: 'Jakarta',
            isActive: true,
            createdAt: '2026-12-19T00:00:00.000Z',
            updatedAt: '2026-12-19T00:00:00.000Z',
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    renderWithQuery(<WarehouseStocksTable warehouseId={WH_A} />);

    await waitFor(() => {
      expect(screen.getByText('SKU-KRITIS')).toBeInTheDocument();
      expect(screen.getByText('Stok Menipis')).toBeInTheDocument();
    });
  });

  it('menyembunyikan tombol hapus mutasi untuk transaksi terikat invoice', async () => {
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
      if (url.startsWith('/api/v1/stock-movements')) {
        return new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                id: 'mov-manual',
                productId: PRODUCT_ID,
                sourceWarehouseId: null,
                targetWarehouseId: WH_A,
                movementType: 'in',
                quantityDelta: 10,
                referenceType: null,
                referenceId: null,
                notes: 'Stok awal',
                createdBy: 'u-1',
                createdAt: '2026-12-19T00:00:00.000Z',
              },
              {
                id: 'mov-inv',
                productId: PRODUCT_ID,
                sourceWarehouseId: WH_A,
                targetWarehouseId: null,
                movementType: 'out',
                quantityDelta: 2,
                referenceType: 'invoice',
                referenceId: 'inv-1',
                notes: 'Faktur',
                createdBy: 'u-1',
                createdAt: '2026-12-19T00:00:00.000Z',
              },
            ],
            meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: [],
          meta: { page: 1, limit: 100, total: 0, totalPages: 0 },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    renderWithQuery(<StockMovementsTable />);

    await waitFor(() => {
      const deleteButtons = screen.getAllByRole('button', { name: 'Hapus mutasi manual' });
      expect(deleteButtons).toHaveLength(1);
    });
  });
});
