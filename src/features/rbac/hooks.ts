'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authQueryKeys } from '@/features/auth/api';
import {
  assignRolePermissions,
  createRole,
  deleteRole,
  fetchPermissions,
  fetchRoleDetail,
  fetchRoles,
  rbacQueryKeys,
  revokeRolePermission,
  syncRolePermissions,
  updateRole,
} from './api';
import type { CreateRoleDto, UpdateRoleDto } from './types';

export function usePermissionsQuery(enabled = true) {
  return useQuery({
    queryKey: rbacQueryKeys.permissions(),
    queryFn: fetchPermissions,
    enabled,
    staleTime: 300_000,
  });
}

export function useRolesQuery(page = 1, limit = 20, enabled = true) {
  return useQuery({
    queryKey: rbacQueryKeys.roles(page, limit),
    queryFn: () => fetchRoles(page, limit),
    enabled,
  });
}

export function useRoleDetailQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: rbacQueryKeys.roleDetail(id),
    queryFn: () => fetchRoleDetail(id),
    enabled: enabled && Boolean(id),
  });
}

export function useCreateRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateRoleDto) => createRole(dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: rbacQueryKeys.all });
    },
  });
}

export function useUpdateRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateRoleDto }) => updateRole(id, dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: rbacQueryKeys.all });
    },
  });
}

export function useDeleteRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: rbacQueryKeys.all });
    },
  });
}

export function useSyncRolePermissionsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permissionIds }: { id: string; permissionIds: string[] }) =>
      syncRolePermissions(id, permissionIds),
    onSuccess: async (_, vars) => {
      await queryClient.invalidateQueries({ queryKey: rbacQueryKeys.roleDetail(vars.id) });
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.me() });
    },
  });
}

export function useAssignRolePermissionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permissionIds }: { id: string; permissionIds: string[] }) =>
      assignRolePermissions(id, permissionIds),
    onSuccess: async (_, vars) => {
      await queryClient.invalidateQueries({ queryKey: rbacQueryKeys.roleDetail(vars.id) });
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.me() });
    },
  });
}

export function useRevokeRolePermissionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permissionId }: { id: string; permissionId: string }) =>
      revokeRolePermission(id, permissionId),
    onSuccess: async (_, vars) => {
      await queryClient.invalidateQueries({ queryKey: rbacQueryKeys.roleDetail(vars.id) });
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.me() });
    },
  });
}
