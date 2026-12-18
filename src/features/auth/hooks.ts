'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authQueryKeys, fetchCurrentUser, loginTenant, logoutTenant, registerTenant } from './api';
import type { LoginDto, RegisterTenantDto } from './types';

export function useSessionQuery(enabled = true) {
  return useQuery({
    queryKey: authQueryKeys.me(),
    queryFn: fetchCurrentUser,
    enabled,
    staleTime: 60_000,
    retry: false,
  });
}

export function useRegisterTenantMutation() {
  return useMutation({
    mutationFn: (dto: RegisterTenantDto) => registerTenant(dto),
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: LoginDto) => loginTenant(dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.me() });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutTenant,
    onSettled: () => {
      queryClient.clear();
    },
  });
}
