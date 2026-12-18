import { describe, expect, it, vi } from 'vitest';
import { forwardToBackend } from '@/lib/api/bff-proxy';

describe('BFF Proxy forwardToBackend', () => {
  it('membuang X-Tenant-Slug kiriman klien dan menyuntikkan slug murni dari Host subdomain', async () => {
    const captured: { headers: Headers | null; url: string } = {
      headers: null,
      url: '',
    };

    const mockFetch: typeof fetch = vi.fn(async (input, init) => {
      captured.url = String(input);
      captured.headers = new Headers(init?.headers);
      const resHeaders = new Headers({
        'content-type': 'application/json',
        'x-request-id': 'req-123',
      });
      resHeaders.append('set-cookie', 'access_token=jwt1; HttpOnly; Path=/');
      resHeaders.append('set-cookie', 'refresh_token=ref1; HttpOnly; Path=/api/v1/auth');
      return new Response(JSON.stringify({ success: true, data: { id: 'u1' } }), {
        status: 200,
        headers: resHeaders,
      });
    });

    const req = new Request('http://acme.localhost:23000/api/v1/products?page=2&limit=10', {
      method: 'GET',
      headers: {
        host: 'acme.localhost:23000',
        'x-tenant-slug': 'tenant-palsu',
        cookie: 'access_token=abc',
      },
    });

    const res = await forwardToBackend(req, ['products'], {
      apiInternalUrl: 'http://127.0.0.1:28080',
      baseDomain: 'localhost',
      fetchImpl: mockFetch,
    });

    expect(captured.url).toBe('http://127.0.0.1:28080/api/v1/products?page=2&limit=10');
    expect(captured.headers?.get('x-tenant-slug')).toBe('acme');
    expect(captured.headers?.get('cookie')).toBe('access_token=abc');
    expect(res.status).toBe(200);
    expect(res.headers.get('x-request-id')).toBe('req-123');
    expect(res.headers.getSetCookie()).toEqual([
      'access_token=jwt1; HttpOnly; Path=/',
      'refresh_token=ref1; HttpOnly; Path=/api/v1/auth',
    ]);
  });

  it('tidak mengirim X-Tenant-Slug pada host apex maupun rute registrasi dan health', async () => {
    const sentTenants: Array<string | null> = [];
    const mockFetch: typeof fetch = vi.fn(async (_input, init) => {
      const headers = new Headers(init?.headers);
      sentTenants.push(headers.get('x-tenant-slug'));
      return new Response(JSON.stringify({ success: true, data: {} }), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      });
    });

    const apexReq = new Request('http://localhost:23000/api/v1/auth/register', {
      method: 'POST',
      headers: { host: 'localhost:23000', 'x-tenant-slug': 'spoofed' },
      body: JSON.stringify({ tenantSlug: 'baru' }),
    });
    await forwardToBackend(apexReq, ['auth', 'register'], { fetchImpl: mockFetch });

    const healthOnSubdomain = new Request('http://acme.localhost:23000/api/v1/health', {
      method: 'GET',
      headers: { host: 'acme.localhost:23000' },
    });
    await forwardToBackend(healthOnSubdomain, ['health'], { fetchImpl: mockFetch });

    expect(sentTenants).toEqual([null, null]);
  });

  it('menolak jalur tidak sah atau host tidak dikenal dengan HTTP 400 JSON standar', async () => {
    const traversalReq = new Request('http://acme.localhost:23000/api/v1/../secrets', {
      headers: { host: 'acme.localhost:23000' },
    });
    const resTraversal = await forwardToBackend(traversalReq, ['..', 'secrets']);
    expect(resTraversal.status).toBe(400);
    const jsonTraversal = (await resTraversal.json()) as { success: boolean };
    expect(jsonTraversal.success).toBe(false);

    const invalidHostReq = new Request('http://www.localhost:23000/api/v1/products', {
      headers: { host: 'www.localhost:23000' },
    });
    const resHost = await forwardToBackend(invalidHostReq, ['products']);
    expect(resHost.status).toBe(400);
  });

  it('mengembalikan 502 dalam amplop JSON standar saat backend Rust tidak dapat dijangkau', async () => {
    const failingFetch: typeof fetch = vi.fn(async () => {
      throw new Error('ECONNREFUSED');
    });
    const req = new Request('http://acme.localhost:23000/api/v1/auth/me', {
      headers: { host: 'acme.localhost:23000' },
    });
    const res = await forwardToBackend(req, ['auth', 'me'], { fetchImpl: failingFetch });
    expect(res.status).toBe(502);
    const body = (await res.json()) as { success: boolean; path: string };
    expect(body.success).toBe(false);
    expect(body.path).toBe('/api/v1/auth/me');
  });
});
