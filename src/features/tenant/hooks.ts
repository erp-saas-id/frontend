'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { invoicesQueryKeys } from '@/features/invoices/api';
import {
  fetchDashboardInvoices,
  fetchDashboardProducts,
  fetchDashboardTrialBalance,
  fetchTenantProfile,
  tenantQueryKeys,
  updateTenantProfile,
} from './api';
import type { UpdateTenantDto } from './types';

export function useTenantProfileQuery(enabled: boolean) {
  return useQuery({
    queryKey: tenantQueryKeys.profile(),
    queryFn: fetchTenantProfile,
    enabled,
  });
}

export function useUpdateTenantMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateTenantDto) => updateTenantProfile(dto),
    onSuccess: (updated) => {
      queryClient.setQueryData(tenantQueryKeys.profile(), updated);
    },
  });
}

export function useDashboardTrialBalanceQuery(enabled: boolean) {
  return useQuery({
    queryKey: ['reports', 'trial-balance'],
    queryFn: fetchDashboardTrialBalance,
    enabled,
  });
}

export function useDashboardProductsQuery(enabled: boolean) {
  return useQuery({
    queryKey: ['products', { page: 1, limit: 5 }],
    queryFn: fetchDashboardProducts,
    enabled,
  });
}

export function useDashboardInvoicesQuery(enabled: boolean) {
  return useQuery({
    queryKey: invoicesQueryKeys.list({ page: 1, limit: 5 }),
    queryFn: fetchDashboardInvoices,
    enabled,
  });
}
