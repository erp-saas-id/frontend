import { requestApi, requestPaginated } from '@/lib/api/client';
import type {
  CreateRoleDto,
  PermissionItem,
  RoleDetail,
  RoleSummary,
  UpdateRoleDto,
} from './types';

export const rbacQueryKeys = {
  all: ['rbac'] as const,
  permissions: () => ['rbac', 'permissions'] as const,
  roles: (page: number, limit: number) => ['rbac', 'roles', { page, limit }] as const,
  roleDetail: (id: string) => ['rbac', 'roles', id] as const,
};

export async function fetchPermissions(): Promise<PermissionItem[]> {
  return requestApi<PermissionItem[]>('/permissions', { method: 'GET' });
}

export async function fetchRoles(page = 1, limit = 20) {
  return requestPaginated<RoleSummary>('/roles', {
    query: { page, limit },
  });
}

export async function fetchRoleDetail(id: string): Promise<RoleDetail> {
  return requestApi<RoleDetail>(`/roles/${id}`, { method: 'GET' });
}

export async function createRole(dto: CreateRoleDto): Promise<RoleDetail> {
  return requestApi<RoleDetail>('/roles', {
    method: 'POST',
    body: dto,
  });
}

export async function updateRole(id: string, dto: UpdateRoleDto): Promise<RoleDetail> {
  return requestApi<RoleDetail>(`/roles/${id}`, {
    method: 'PATCH',
    body: dto,
  });
}

export async function deleteRole(id: string): Promise<{ deleted: boolean }> {
  return requestApi<{ deleted: boolean }>(`/roles/${id}`, { method: 'DELETE' });
}

export async function syncRolePermissions(
  id: string,
  permissionIds: string[],
): Promise<{ permissionIds?: string[] }> {
  return requestApi<{ permissionIds?: string[] }>(`/roles/${id}/permissions`, {
    method: 'PUT',
    body: { permissionIds },
  });
}

export async function assignRolePermissions(
  id: string,
  permissionIds: string[],
): Promise<{ assigned?: boolean }> {
  return requestApi<{ assigned?: boolean }>(`/roles/${id}/permissions`, {
    method: 'POST',
    body: { permissionIds },
  });
}

export async function revokeRolePermission(
  id: string,
  permissionId: string,
): Promise<{ revoked?: boolean }> {
  return requestApi<{ revoked?: boolean }>(`/roles/${id}/permissions/${permissionId}`, {
    method: 'DELETE',
  });
}
