import { requestApi, requestPaginated } from '@/lib/api/client';
import type { AccountItem, AccountQueryParams, CreateAccountDto, UpdateAccountDto } from './types';

export const accountsQueryKeys = {
  all: ['accounts'] as const,
  list: (params: AccountQueryParams) => ['accounts', params] as const,
};

export async function fetchAccounts(params: AccountQueryParams = {}) {
  return requestPaginated<AccountItem>('/accounts', {
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      accountType: params.accountType,
      isActive: params.isActive,
    },
  });
}

export async function createAccount(dto: CreateAccountDto): Promise<AccountItem> {
  return requestApi<AccountItem>('/accounts', { method: 'POST', body: dto });
}

export async function updateAccount(id: string, dto: UpdateAccountDto): Promise<AccountItem> {
  return requestApi<AccountItem>(`/accounts/${id}`, { method: 'PATCH', body: dto });
}

export async function deleteAccount(id: string): Promise<{ deleted?: boolean }> {
  return requestApi<{ deleted?: boolean }>(`/accounts/${id}`, { method: 'DELETE' });
}
