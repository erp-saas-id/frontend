import type {
  ApiErrorResponse,
  ApiPaginatedResponse,
  ApiSuccessResponse,
  PaginationMeta,
  QueryParamValue,
  ValidationFieldError,
} from './types';

export class ApiClientError extends Error {
  readonly status: number;
  readonly errors: ValidationFieldError[] | null;
  readonly path: string;
  readonly requestId: string | null;

  constructor(params: {
    status: number;
    message: string;
    errors?: ValidationFieldError[] | null;
    path?: string;
    requestId?: string | null;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.status = params.status;
    this.errors = params.errors ?? null;
    this.path = params.path ?? '';
    this.requestId = params.requestId ?? null;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, QueryParamValue>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  retryOnUnauthorized?: boolean;
  skipAuthRedirect?: boolean;
  fetchImpl?: typeof fetch;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

const AUTH_NO_REFRESH_PATHS = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh-token',
  '/auth/logout',
]);

let activeRefreshPromise: Promise<boolean> | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function resetRefreshFlightForTests(): void {
  activeRefreshPromise = null;
}

function normalizeEndpointPath(path: string): string {
  return path.startsWith('/') ? path : `/${path}`;
}

export function buildApiUrl(path: string, query?: Record<string, QueryParamValue>): string {
  const normalized = normalizeEndpointPath(path);
  const basePath = normalized.startsWith('/api/v1') ? normalized : `/api/v1${normalized}`;
  if (!query) {
    return basePath;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function toApiClientError(response: Response, payload: unknown, path: string): ApiClientError {
  const requestId = response.headers.get('x-request-id');
  if (payload && typeof payload === 'object' && 'success' in payload && payload.success === false) {
    const errPayload = payload as Partial<ApiErrorResponse>;
    return new ApiClientError({
      status: response.status,
      message: typeof errPayload.message === 'string' ? errPayload.message : response.statusText,
      errors: Array.isArray(errPayload.errors) ? errPayload.errors : null,
      path: typeof errPayload.path === 'string' ? errPayload.path : path,
      requestId,
    });
  }

  return new ApiClientError({
    status: response.status,
    message: response.statusText || 'Terjadi galat saat memproses permintaan.',
    errors: null,
    path,
    requestId,
  });
}

export async function refreshSessionOnce(fetchImpl: typeof fetch = fetch): Promise<boolean> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    try {
      const response = await fetchImpl('/api/v1/auth/refresh-token', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

async function executeRequest<TResponse>(
  path: string,
  options: ApiRequestOptions,
  hasRetried: boolean,
): Promise<TResponse> {
  const normalizedPath = normalizeEndpointPath(path);
  const url = buildApiUrl(normalizedPath, options.query);
  const fetchImpl = options.fetchImpl ?? fetch;
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  let encodedBody: string | undefined;
  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    encodedBody = JSON.stringify(options.body);
  }

  const response = await fetchImpl(url, {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers,
    body: encodedBody,
    signal: options.signal,
  });

  const canAttemptRefresh =
    response.status === 401 &&
    !hasRetried &&
    options.retryOnUnauthorized !== false &&
    !AUTH_NO_REFRESH_PATHS.has(normalizedPath);

  if (canAttemptRefresh) {
    const refreshed = await refreshSessionOnce(fetchImpl);
    if (refreshed) {
      return executeRequest<TResponse>(path, options, true);
    }
    if (!options.skipAuthRedirect && unauthorizedHandler) {
      unauthorizedHandler();
    }
  }

  const payload = await parseJsonSafely(response);
  if (!response.ok) {
    throw toApiClientError(response, payload, url);
  }

  return payload as TResponse;
}

export async function requestApiEnvelope<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiSuccessResponse<T>> {
  return executeRequest<ApiSuccessResponse<T>>(path, options, false);
}

export async function requestApi<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const envelope = await requestApiEnvelope<T>(path, options);
  return envelope.data;
}

export async function requestPaginated<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<PaginatedResult<T>> {
  const envelope = await executeRequest<ApiPaginatedResponse<T>>(path, options, false);
  return {
    items: envelope.data,
    meta: envelope.meta,
  };
}
