import { describe, expect, it } from 'vitest';
import {
  buildApexOriginUrl,
  buildTenantOriginUrl,
  isValidTenantSlug,
  normalizeSlugInput,
  resolveHostContext,
} from '@/lib/tenant/resolve-host';

describe('resolveHostContext & helper slug', () => {
  it('mengenali localhost, 127.0.0.1, dan domain dasar sebagai host apex', () => {
    expect(resolveHostContext('localhost:23000', 'localhost')).toEqual({
      kind: 'apex',
      hostname: 'localhost',
    });
    expect(resolveHostContext('127.0.0.1:23000', 'localhost')).toEqual({
      kind: 'apex',
      hostname: '127.0.0.1',
    });
    expect(resolveHostContext('erp.example.com', 'erp.example.com')).toEqual({
      kind: 'apex',
      hostname: 'erp.example.com',
    });
  });

  it('mengekstrak slug tenant valid dari subdomain dengan atau tanpa port', () => {
    expect(resolveHostContext('maju-jaya.localhost:23000', 'localhost')).toEqual({
      kind: 'tenant',
      hostname: 'maju-jaya.localhost',
      slug: 'maju-jaya',
    });
    expect(resolveHostContext('pt-alfa.erp.example.com', 'erp.example.com')).toEqual({
      kind: 'tenant',
      hostname: 'pt-alfa.erp.example.com',
      slug: 'pt-alfa',
    });
  });

  it('menolak subdomain tercadang, bertingkat ganda, atau host asing', () => {
    expect(resolveHostContext('www.localhost:23000').kind).toBe('invalid');
    expect(resolveHostContext('api.localhost:23000').kind).toBe('invalid');
    expect(resolveHostContext('a.b.localhost:23000').kind).toBe('invalid');
    expect(resolveHostContext('-invalid.localhost:23000').kind).toBe('invalid');
    expect(resolveHostContext('foreign-domain.test:23000', 'localhost').kind).toBe('invalid');
    expect(resolveHostContext('', 'localhost').kind).toBe('invalid');
  });

  it('memvalidasi dan membentuk URL origin tenant serta apex secara akurat', () => {
    expect(isValidTenantSlug('toko-satu')).toBe(true);
    expect(isValidTenantSlug('www')).toBe(false);
    expect(normalizeSlugInput(' PT Maju_Jaya ')).toBe('pt-maju-jaya');
    expect(
      buildTenantOriginUrl('maju-jaya', {
        protocol: 'http:',
        baseDomain: 'localhost',
        port: '23000',
        path: '/login',
      }),
    ).toBe('http://maju-jaya.localhost:23000/login');
    expect(
      buildApexOriginUrl({
        protocol: 'https:',
        baseDomain: 'erp.example.com',
        port: '443',
        path: '/register',
      }),
    ).toBe('https://erp.example.com/register');
  });
});
