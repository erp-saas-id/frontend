import { requestApi } from '@/lib/api/client';
import type {
  LoginDto,
  LoginResponseData,
  MeResponseData,
  RegisterTenantDto,
  RegisterTenantResult,
} from './types';

export const authQueryKeys = {
  all: ['auth'] as const,
  me: () => ['auth', 'me'] as const,
};

export async function registerTenant(dto: RegisterTenantDto): Promise<RegisterTenantResult> {
  return requestApi<RegisterTenantResult>('/auth/register', {
    method: 'POST',
    body: dto,
    retryOnUnauthorized: false,
    skipAuthRedirect: true,
  });
}

export async function loginTenant(dto: LoginDto): Promise<LoginResponseData> {
  return requestApi<LoginResponseData>('/auth/login', {
    method: 'POST',
    body: dto,
    retryOnUnauthorized: false,
    skipAuthRedirect: true,
  });
}

export async function logoutTenant(): Promise<{ loggedOut: boolean }> {
  return requestApi<{ loggedOut: boolean }>('/auth/logout', {
    method: 'POST',
    retryOnUnauthorized: false,
    skipAuthRedirect: true,
  });
}

export async function fetchCurrentUser(): Promise<MeResponseData> {
  return requestApi<MeResponseData>('/auth/me', {
    method: 'GET',
    skipAuthRedirect: true,
  });
}
