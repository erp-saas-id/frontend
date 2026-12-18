import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiClientError,
  requestApi,
  resetRefreshFlightForTests,
  setUnauthorizedHandler,
} from '@/lib/api/client';

describe('API Client single-flight refresh pada HTTP 401', () => {
  beforeEach(() => {
    resetRefreshFlightForTests();
    setUnauthorizedHandler(null);
  });

  it('menggabungkan permintaan refresh paralel menjadi satu POST /api/v1/auth/refresh-token sebelum retry', async () => {
    let refreshed = false;
    let refreshCallCount = 0;

    const mockFetch: typeof fetch = vi.fn(async (input) => {
      const url = String(input);
      if (url === '/api/v1/auth/refresh-token') {
        refreshCallCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 15));
        refreshed = true;
        return new Response(JSON.stringify({ success: true, data: {} }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }

      if (!refreshed) {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Access token expired',
            errors: null,
            timestamp: '2026-12-19T00:00:00.000Z',
            path: url,
          }),
          { status: 401, headers: { 'content-type': 'application/json' } },
        );
      }

      return new Response(JSON.stringify({ success: true, data: { resource: url } }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    const [productsRes, warehousesRes, accountsRes] = await Promise.all([
      requestApi<{ resource: string }>('/products', { fetchImpl: mockFetch }),
      requestApi<{ resource: string }>('/warehouses', { fetchImpl: mockFetch }),
      requestApi<{ resource: string }>('/accounts', { fetchImpl: mockFetch }),
    ]);

    expect(refreshCallCount).toBe(1);
    expect(productsRes.resource).toBe('/api/v1/products');
    expect(warehousesRes.resource).toBe('/api/v1/warehouses');
    expect(accountsRes.resource).toBe('/api/v1/accounts');
  });

  it('memanggil handler sesi habis ketika refresh token gagal serta melempar ApiClientError', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);

    const mockFetch: typeof fetch = vi.fn(async (input) => {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Sesi kedaluwarsa',
          errors: null,
          timestamp: '2026-12-19T00:00:00.000Z',
          path: String(input),
        }),
        { status: 401, headers: { 'content-type': 'application/json' } },
      );
    });

    await expect(requestApi('/auth/me', { fetchImpl: mockFetch })).rejects.toBeInstanceOf(
      ApiClientError,
    );
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('tidak memicu refresh token saat POST /auth/login mengembalikan 401', async () => {
    let calls = 0;
    const mockFetch: typeof fetch = vi.fn(async () => {
      calls += 1;
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Email atau kata sandi salah',
          errors: null,
          timestamp: '2026-12-19T00:00:00.000Z',
          path: '/api/v1/auth/login',
        }),
        { status: 401, headers: { 'content-type': 'application/json' } },
      );
    });

    await expect(
      requestApi('/auth/login', {
        method: 'POST',
        body: { email: 'a@b.test', password: 'salah' },
        fetchImpl: mockFetch,
      }),
    ).rejects.toMatchObject({ status: 401, message: 'Email atau kata sandi salah' });
    expect(calls).toBe(1);
  });
});
