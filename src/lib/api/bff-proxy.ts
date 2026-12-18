import { NextResponse } from 'next/server';
import { resolveHostContext } from '@/lib/tenant/resolve-host';

const APEX_ONLY_API_PATHS = new Set(['health', 'auth/register']);
const ALLOWED_FORWARD_HEADERS = [
  'content-type',
  'accept',
  'cookie',
  'authorization',
  'x-request-id',
];

export interface ForwardProxyOptions {
  apiInternalUrl?: string;
  baseDomain?: string;
  fetchImpl?: typeof fetch;
}

function buildErrorJsonResponse(status: number, message: string, path: string): NextResponse {
  return NextResponse.json(
    {
      success: false,
      message,
      errors: null,
      timestamp: new Date().toISOString(),
      path,
    },
    { status },
  );
}

function hasInvalidSegments(segments: readonly string[]): boolean {
  if (segments.length === 0) {
    return true;
  }
  return segments.some((seg) => !seg || seg === '.' || seg === '..' || seg.includes('\\'));
}

function readSetCookies(headers: Headers): string[] {
  const maybeHeaders = headers as Headers & { getSetCookie?: () => string[] };
  if (typeof maybeHeaders.getSetCookie === 'function') {
    return maybeHeaders.getSetCookie();
  }
  const combined = headers.get('set-cookie');
  return combined ? [combined] : [];
}

function buildForwardHeaders(request: Request, tenantSlug: string | null): Headers {
  const forwardHeaders = new Headers();
  for (const name of ALLOWED_FORWARD_HEADERS) {
    const val = request.headers.get(name);
    if (val) {
      forwardHeaders.set(name, val);
    }
  }
  if (tenantSlug) {
    forwardHeaders.set('x-tenant-slug', tenantSlug);
  }
  return forwardHeaders;
}

export async function forwardToBackend(
  request: Request,
  pathSegments: string[],
  options: ForwardProxyOptions = {},
): Promise<NextResponse> {
  const apiPath = `/api/v1/${pathSegments.join('/')}`;
  if (hasInvalidSegments(pathSegments)) {
    return buildErrorJsonResponse(400, 'Jalur API tidak valid.', apiPath);
  }

  const rawHost = request.headers.get('host') ?? new URL(request.url).host;
  const baseDomain = options.baseDomain ?? process.env.NEXT_PUBLIC_BASE_DOMAIN ?? 'localhost';
  const hostContext = resolveHostContext(rawHost, baseDomain);

  if (hostContext.kind === 'invalid') {
    return buildErrorJsonResponse(400, hostContext.reason, apiPath);
  }

  const joinedPath = pathSegments.join('/');
  const tenantSlug =
    hostContext.kind === 'tenant' && !APEX_ONLY_API_PATHS.has(joinedPath) ? hostContext.slug : null;

  const baseUpstream = (
    options.apiInternalUrl ??
    process.env.API_INTERNAL_URL ??
    'http://127.0.0.1:28080'
  ).replace(/\/+$/, '');
  const incomingUrl = new URL(request.url);
  const targetUrl = `${baseUpstream}${apiPath}${incomingUrl.search}`;

  const method = request.method.toUpperCase();
  const bodyBuffer =
    method === 'GET' || method === 'HEAD' ? undefined : await request.arrayBuffer();
  const requestBody = bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined;

  const fetchImpl = options.fetchImpl ?? fetch;

  try {
    const upstreamRes = await fetchImpl(targetUrl, {
      method,
      headers: buildForwardHeaders(request, tenantSlug),
      body: requestBody,
      redirect: 'manual',
    });

    const responseHeaders = new Headers();
    const contentType = upstreamRes.headers.get('content-type');
    if (contentType) {
      responseHeaders.set('content-type', contentType);
    }
    const requestId = upstreamRes.headers.get('x-request-id');
    if (requestId) {
      responseHeaders.set('x-request-id', requestId);
    }
    const cacheControl = upstreamRes.headers.get('cache-control');
    if (cacheControl) {
      responseHeaders.set('cache-control', cacheControl);
    }

    for (const cookieValue of readSetCookies(upstreamRes.headers)) {
      responseHeaders.append('set-cookie', cookieValue);
    }

    const payload = await upstreamRes.arrayBuffer();
    return new NextResponse(payload.byteLength > 0 ? payload : null, {
      status: upstreamRes.status,
      headers: responseHeaders,
    });
  } catch {
    return buildErrorJsonResponse(
      502,
      'Layanan backend API tidak dapat dijangkau. Periksa apakah server backend telah berjalan.',
      apiPath,
    );
  }
}
