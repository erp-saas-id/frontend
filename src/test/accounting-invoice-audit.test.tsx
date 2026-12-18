import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/components/providers/toast-context';
import { AccountsTable } from '@/features/accounts/components/accounts-table';
import { InvoiceDetailView } from '@/features/invoices/components/invoice-detail-view';
import { buildCreateInvoicePayload, calculateInvoicePreview } from '@/features/invoices/utils';
import { TrialBalanceView } from '@/features/journals/components/trial-balance-view';
import type { ProductItem } from '@/features/products/types';
import { ALL_PERMISSION_CODES } from '@/lib/permissions/catalog';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(),
}));

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ToastProvider>{ui}</ToastProvider>
    </QueryClientProvider>,
  );
}

const PROD_A: ProductItem = {
  id: '11111111-1111-4111-8111-111111111111',
  sku: 'LAPTOP-01',
  name: 'Laptop Pro',
  description: '',
  purchasePrice: 8_000_000,
  sellingPrice: 10_000_000,
  minStock: 2,
  isActive: true,
  createdAt: '2026-12-19T00:00:00.000Z',
  updatedAt: '2026-12-19T00:00:00.000Z',
};
const WH_A = '22222222-2222-4222-8222-222222222222';

function mockMeFetch(handler: (url: string, init?: RequestInit) => Response) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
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
    return handler(url, init);
  });
}

describe('Modul akuntansi COA, faktur multi-item, void, dan neraca saldo', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    mockReplace.mockReset();
  });

  it('menghitung pratinjau integer Rupiah dan mengosongkan invoiceNumber kosong pada payload', () => {
    const map = new Map([[PROD_A.id, PROD_A]]);
    const preview = calculateInvoicePreview(
      [
        { productId: PROD_A.id, warehouseId: WH_A, quantity: 2, unitPriceInput: '' },
        { productId: PROD_A.id, warehouseId: WH_A, quantity: 3, unitPriceInput: '9500000' },
      ],
      map,
    );
    expect(preview.lineSubtotals).toEqual([20_000_000, 28_500_000]);
    expect(preview.totalAmount).toBe(48_500_000);

    const payload = buildCreateInvoicePayload({
      invoiceNumber: '   ',
      customerName: 'PT Pelanggan',
      paymentMethod: 'credit',
      notes: ' Tempo 30 hari ',
      items: [{ productId: PROD_A.id, warehouseId: WH_A, quantity: 2, unitPriceInput: '' }],
    });
    expect(payload.invoiceNumber).toBeUndefined();
    expect(payload.items[0]?.unitPrice).toBeUndefined();
  });

  it('menyembunyikan tombol hapus pada akun sistem COA 1001', async () => {
    mockMeFetch(
      () =>
        new Response(
          JSON.stringify({
            success: true,
            data: [
              {
                id: 'coa-1',
                code: '1001',
                name: 'Kas',
                accountType: 'asset',
                isSystem: true,
                isActive: true,
                createdAt: '2026-12-19T00:00:00.000Z',
                updatedAt: '2026-12-19T00:00:00.000Z',
              },
              {
                id: 'coa-2',
                code: '5001',
                name: 'Beban Operasional',
                accountType: 'expense',
                isSystem: false,
                isActive: true,
                createdAt: '2026-12-19T00:00:00.000Z',
                updatedAt: '2026-12-19T00:00:00.000Z',
              },
            ],
            meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
    );

    renderWithQuery(<AccountsTable />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Hapus akun 5001' })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: 'Hapus akun 1001' })).toBeNull();
  });

  it('menampilkan tombol Void saat faktur issued dan tombol Hapus saat faktur voided', async () => {
    mockMeFetch((url) => {
      const status = url.endsWith('/inv-void') ? 'voided' : 'issued';
      return new Response(
        JSON.stringify({
          success: true,
          data: {
            id: url.endsWith('/inv-void') ? 'inv-void' : 'inv-issued',
            invoiceNumber: 'INV-001',
            customerName: 'PT Satu',
            paymentMethod: 'cash',
            status,
            totalAmount: 10_000_000,
            notes: '',
            issuedAt: '2026-12-19T00:00:00.000Z',
            voidedAt: status === 'voided' ? '2026-12-19T01:00:00.000Z' : null,
            createdBy: 'u-1',
            createdAt: '2026-12-19T00:00:00.000Z',
            updatedAt: '2026-12-19T00:00:00.000Z',
            items: [],
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    const issuedRender = renderWithQuery(<InvoiceDetailView invoiceId="inv-issued" />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Batalkan Faktur/i })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Hapus Faktur/i })).toBeNull();
    issuedRender.unmount();

    renderWithQuery(<InvoiceDetailView invoiceId="inv-void" />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Hapus Faktur/i })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Batalkan Faktur/i })).toBeNull();
  });

  it('menampilkan total debit kredit dan status Seimbang pada Neraca Saldo', async () => {
    mockMeFetch(
      () =>
        new Response(
          JSON.stringify({
            success: true,
            data: {
              accounts: [
                {
                  accountId: 'a-1',
                  code: '1001',
                  name: 'Kas',
                  accountType: 'asset',
                  totalDebit: 10_000_000,
                  totalCredit: 0,
                  netBalance: 10_000_000,
                },
                {
                  accountId: 'a-2',
                  code: '4001',
                  name: 'Pendapatan',
                  accountType: 'revenue',
                  totalDebit: 0,
                  totalCredit: 10_000_000,
                  netBalance: 10_000_000,
                },
              ],
              grandTotalDebit: 10_000_000,
              grandTotalCredit: 10_000_000,
              isBalanced: true,
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
    );

    renderWithQuery(<TrialBalanceView />);

    await waitFor(() => {
      expect(screen.getByText('Seimbang')).toBeInTheDocument();
      expect(screen.getByText('Grand Total Debit:')).toBeInTheDocument();
    });
  });

  it('menghapus lunak faktur voided tanpa memicu refetch GET detail 404 setelah navigasi', async () => {
    let detailGetCount = 0;
    let deleteCount = 0;

    mockMeFetch((url, init) => {
      const method = init?.method ?? 'GET';
      if (url === '/api/v1/invoices/inv-void' && method === 'GET') {
        detailGetCount += 1;
        if (detailGetCount > 1) {
          return new Response(
            JSON.stringify({ success: false, message: 'Invoice tidak ditemukan.' }),
            { status: 404, headers: { 'content-type': 'application/json' } },
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'inv-void',
              invoiceNumber: 'INV-VOID-1',
              customerName: 'CV Mitra',
              paymentMethod: 'cash',
              status: 'voided',
              totalAmount: 875_000,
              notes: '',
              issuedAt: '2026-12-19T00:00:00.000Z',
              voidedAt: '2026-12-19T01:00:00.000Z',
              createdBy: 'u-1',
              createdAt: '2026-12-19T00:00:00.000Z',
              updatedAt: '2026-12-19T01:00:00.000Z',
              items: [],
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url === '/api/v1/invoices/inv-void' && method === 'DELETE') {
        deleteCount += 1;
        return new Response(JSON.stringify({ success: true, data: { deleted: true } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response(
        JSON.stringify({
          success: true,
          data: [],
          meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });

    renderWithQuery(<InvoiceDetailView invoiceId="inv-void" />);

    const triggerBtn = await screen.findByRole('button', { name: 'Hapus Faktur' });
    fireEvent.click(triggerBtn);

    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hapus Faktur' }));

    await waitFor(() => {
      expect(deleteCount).toBe(1);
      expect(mockReplace).toHaveBeenCalledWith('/sales/invoices');
    });

    await waitFor(() => {
      expect(detailGetCount).toBe(1);
      expect(screen.queryByText('Faktur penjualan tidak ditemukan.')).toBeNull();
    });
  });

  it('menampilkan banner galat inline di dalam ConfirmDialog saat hapus faktur gagal 409', async () => {
    mockMeFetch((url, init) => {
      const method = init?.method ?? 'GET';
      if (url === '/api/v1/invoices/inv-void' && method === 'GET') {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              id: 'inv-void',
              invoiceNumber: 'INV-VOID-2',
              customerName: 'CV Mitra',
              paymentMethod: 'cash',
              status: 'voided',
              totalAmount: 875_000,
              notes: '',
              issuedAt: '2026-12-19T00:00:00.000Z',
              voidedAt: '2026-12-19T01:00:00.000Z',
              createdBy: 'u-1',
              createdAt: '2026-12-19T00:00:00.000Z',
              updatedAt: '2026-12-19T01:00:00.000Z',
              items: [],
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url === '/api/v1/invoices/inv-void' && method === 'DELETE') {
        return new Response(
          JSON.stringify({ success: false, message: 'Faktur tidak dapat dihapus saat ini.' }),
          { status: 409, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ success: true, data: {} }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    renderWithQuery(<InvoiceDetailView invoiceId="inv-void" />);

    fireEvent.click(await screen.findByRole('button', { name: 'Hapus Faktur' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hapus Faktur' }));

    await waitFor(() => {
      const alertBanner = within(screen.getByRole('dialog')).getByRole('alert');
      expect(alertBanner).toHaveTextContent('Faktur tidak dapat dihapus saat ini.');
    });
    expect(screen.queryByText('Gagal menghapus faktur')).toBeNull();
  });
});
