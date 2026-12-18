import { requestApi, requestPaginated } from '@/lib/api/client';
import type { CreateUserDto, UpdateUserDto, UserDetail, UserItem } from './types';

export const usersQueryKeys = {
  all: ['users'] as const,
  list: (page: number, limit: number) => ['users', 'list', { page, limit }] as const,
  detail: (id: string) => ['users', 'detail', id] as const,
};

export async function fetchUsers(page = 1, limit = 20) {
  return requestPaginated<UserItem>('/users', {
    query: { page, limit },
  });
}

export async function fetchUserDetail(id: string): Promise<UserDetail> {
  return requestApi<UserDetail>(`/users/${id}`, { method: 'GET' });
}

export async function createUser(dto: CreateUserDto): Promise<UserItem> {
  return requestApi<UserItem>('/users', { method: 'POST', body: dto });
}

export async function updateUser(id: string, dto: UpdateUserDto): Promise<UserItem> {
  return requestApi<UserItem>(`/users/${id}`, { method: 'PATCH', body: dto });
}

export async function deleteUser(id: string): Promise<{ deleted?: boolean }> {
  return requestApi<{ deleted?: boolean }>(`/users/${id}`, { method: 'DELETE' });
}

export async function syncUserRoles(id: string, roleIds: string[]): Promise<unknown> {
  return requestApi<unknown>(`/users/${id}/roles`, { method: 'PUT', body: { roleIds } });
}

export async function assignUserRoles(id: string, roleIds: string[]): Promise<unknown> {
  return requestApi<unknown>(`/users/${id}/roles`, { method: 'POST', body: { roleIds } });
}

export async function revokeUserRole(id: string, roleId: string): Promise<unknown> {
  return requestApi<unknown>(`/users/${id}/roles/${roleId}`, { method: 'DELETE' });
}
