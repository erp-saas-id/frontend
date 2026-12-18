import { requestApi, requestPaginated } from '@/lib/api/client';
import type {
  DashboardInvoiceSummary,
  DashboardProductSummary,
  DashboardTrialBalanceSummary,
  TenantProfile,
  UpdateTenantDto,
} from './types';

export const tenantQueryKeys = {
  all: ['tenant'] as const,
  profile: () => ['tenant', 'profile'] as const,
};

export async function fetchTenantProfile(): Promise<TenantProfile> {
  return requestApi<TenantProfile>('/tenant', { method: 'GET' });
}

export async function updateTenantProfile(dto: UpdateTenantDto): Promise<TenantProfile> {
  return requestApi<TenantProfile>('/tenant', {
    method: 'PATCH',
    body: dto,
  });
}

export async function fetchDashboardTrialBalance(): Promise<DashboardTrialBalanceSummary> {
  return requestApi<DashboardTrialBalanceSummary>('/reports/trial-balance', { method: 'GET' });
}

export async function fetchDashboardProducts() {
  return requestPaginated<DashboardProductSummary>('/products', {
    query: { page: 1, limit: 5 },
  });
}

export async function fetchDashboardInvoices() {
  return requestPaginated<DashboardInvoiceSummary>('/invoices', {
    query: { page: 1, limit: 5 },
  });
}
