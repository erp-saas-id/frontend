export type HostContext =
  | { kind: 'apex'; hostname: string }
  | { kind: 'tenant'; hostname: string; slug: string }
  | { kind: 'invalid'; hostname: string; reason: string };

const RESERVED_TENANT_SLUGS = new Set(['www', 'api', 'localhost']);
const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function isValidTenantSlug(slug: string): boolean {
  const trimmed = slug.trim();
  if (trimmed.length < 2 || trimmed.length > 63) {
    return false;
  }
  if (RESERVED_TENANT_SLUGS.has(trimmed)) {
    return false;
  }
  return SLUG_PATTERN.test(trimmed);
}

export function normalizeSlugInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]/g, '-')
    .replaceAll(/-+/g, '-')
    .replace(/^-+/, '')
    .slice(0, 63);
}

export function stripHostPort(rawHost: string): string {
  const trimmed = rawHost.trim().toLowerCase();
  if (!trimmed) {
    return '';
  }
  if (trimmed.startsWith('[')) {
    const endBracket = trimmed.indexOf(']');
    return endBracket >= 0 ? trimmed.slice(1, endBracket) : '';
  }
  const colonIdx = trimmed.indexOf(':');
  return colonIdx >= 0 ? trimmed.slice(0, colonIdx) : trimmed;
}

export function resolveHostContext(
  rawHost: string | null | undefined,
  baseDomain = 'localhost',
): HostContext {
  const hostname = stripHostPort(rawHost ?? '');
  const normalizedBase = stripHostPort(baseDomain) || 'localhost';

  if (!hostname) {
    return { kind: 'invalid', hostname, reason: 'Header Host tidak tersedia.' };
  }

  if (hostname === '127.0.0.1' || hostname === '::1' || hostname === normalizedBase) {
    return { kind: 'apex', hostname };
  }

  const candidateDomains =
    normalizedBase === 'localhost' ? ['localhost'] : [normalizedBase, 'localhost'];

  for (const domain of candidateDomains) {
    const suffix = `.${domain}`;
    if (hostname.endsWith(suffix)) {
      const subdomain = hostname.slice(0, -suffix.length);
      if (!subdomain || subdomain.includes('.') || !isValidTenantSlug(subdomain)) {
        return {
          kind: 'invalid',
          hostname,
          reason: `Subdomain tenant '${subdomain}' tidak valid.`,
        };
      }
      return { kind: 'tenant', hostname, slug: subdomain };
    }
  }

  return {
    kind: 'invalid',
    hostname,
    reason: `Host '${hostname}' tidak cocok dengan domain aplikasi '${normalizedBase}'.`,
  };
}

function formatPortSuffix(port?: string | number | null): string {
  const raw = port === undefined || port === null ? '' : String(port).trim();
  if (!raw || raw === '80' || raw === '443') {
    return '';
  }
  return `:${raw}`;
}

export function buildTenantOriginUrl(
  slug: string,
  options?: {
    protocol?: string;
    baseDomain?: string;
    port?: string | number | null;
    path?: string;
  },
): string {
  const protocol = (options?.protocol ?? 'http:').replace(/:$/, '');
  const baseDomain = stripHostPort(options?.baseDomain ?? 'localhost') || 'localhost';
  const portSuffix = formatPortSuffix(options?.port);
  const path = options?.path
    ? options.path.startsWith('/')
      ? options.path
      : `/${options.path}`
    : '';
  return `${protocol}://${slug.trim().toLowerCase()}.${baseDomain}${portSuffix}${path}`;
}

export function buildApexOriginUrl(options?: {
  protocol?: string;
  baseDomain?: string;
  port?: string | number | null;
  path?: string;
}): string {
  const protocol = (options?.protocol ?? 'http:').replace(/:$/, '');
  const baseDomain = stripHostPort(options?.baseDomain ?? 'localhost') || 'localhost';
  const portSuffix = formatPortSuffix(options?.port);
  const path = options?.path
    ? options.path.startsWith('/')
      ? options.path
      : `/${options.path}`
    : '';
  return `${protocol}://${baseDomain}${portSuffix}${path}`;
}
