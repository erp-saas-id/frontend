import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { buildApexOriginUrl, resolveHostContext } from '@/lib/tenant/resolve-host';

const TENANT_ONLY_PREFIXES = [
  '/login',
  '/dashboard',
  '/settings',
  '/access',
  '/inventory',
  '/accounting',
  '/sales',
  '/audit-logs',
];

function isTenantOnlyPath(pathname: string): boolean {
  return TENANT_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const rawHost = request.headers.get('host');
  const baseDomain = process.env.NEXT_PUBLIC_BASE_DOMAIN ?? 'localhost';
  const hostContext = resolveHostContext(rawHost, baseDomain);

  if (hostContext.kind === 'apex') {
    if (isTenantOnlyPath(pathname)) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  if (hostContext.kind === 'tenant') {
    if (pathname === '/register') {
      const target = buildApexOriginUrl({
        protocol: request.nextUrl.protocol,
        baseDomain,
        port: request.nextUrl.port || process.env.NEXT_PUBLIC_APP_PORT,
        path: '/register',
      });
      return NextResponse.redirect(target);
    }

    const hasAccessCookie = Boolean(request.cookies.get('access_token')?.value);
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    if (pathname === '/login' && hasAccessCookie) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
