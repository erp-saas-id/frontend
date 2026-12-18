'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  accountsQueryKeys,
  createAccount,
  deleteAccount,
  fetchAccounts,
  updateAccount,
} from './api';
import type { AccountQueryParams, CreateAccountDto, UpdateAccountDto } from './types';

export function useAccountsQuery(params: AccountQueryParams, enabled = true) {
  return useQuery({
    queryKey: accountsQueryKeys.list(params),
    queryFn: () => fetchAccounts(params),
    enabled,
  });
}

export function useCreateAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAccountDto) => createAccount(dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: accountsQueryKeys.all });
    },
  });
}

export function useUpdateAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateAccountDto }) => updateAccount(id, dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: accountsQueryKeys.all });
    },
  });
}

export function useDeleteAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAccount(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: accountsQueryKeys.all });
    },
  });
}
