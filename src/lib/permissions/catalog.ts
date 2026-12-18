export const ALL_PERMISSION_CODES = [
  'tenant:profile:view',
  'tenant:profile:update',
  'rbac:permission:view',
  'rbac:role:view',
  'rbac:role:create',
  'rbac:role:update',
  'rbac:role:delete',
  'rbac:role_permission:assign',
  'rbac:role_permission:revoke',
  'rbac:user:view',
  'rbac:user:create',
  'rbac:user:update',
  'rbac:user:delete',
  'rbac:user_role:assign',
  'rbac:user_role:revoke',
  'inventory:product:view',
  'inventory:product:create',
  'inventory:product:update',
  'inventory:product:delete',
  'inventory:warehouse:view',
  'inventory:warehouse:create',
  'inventory:warehouse:update',
  'inventory:warehouse:delete',
  'inventory:stock:view',
  'inventory:stock:in',
  'inventory:stock:out',
  'inventory:stock:transfer',
  'inventory:stock:adjust',
  'accounting:account:view',
  'accounting:account:create',
  'accounting:account:update',
  'accounting:account:delete',
  'accounting:invoice:view',
  'accounting:invoice:create',
  'accounting:invoice:void',
  'accounting:journal:view',
  'accounting:report:view',
  'audit:log:view',
] as const;

export type PermissionCode = (typeof ALL_PERMISSION_CODES)[number];

export const OWNER_PROTECTED_RBAC_PERMISSIONS: readonly PermissionCode[] = [
  'rbac:permission:view',
  'rbac:role:view',
  'rbac:role:create',
  'rbac:role:update',
  'rbac:role:delete',
  'rbac:role_permission:assign',
  'rbac:role_permission:revoke',
  'rbac:user:view',
  'rbac:user:create',
  'rbac:user:update',
  'rbac:user:delete',
  'rbac:user_role:assign',
  'rbac:user_role:revoke',
];

const OWNER_PROTECTED_SET = new Set<string>(OWNER_PROTECTED_RBAC_PERMISSIONS);

export const PERMISSION_MODULE_LABELS: Record<string, string> = {
  tenant: 'Perusahaan',
  rbac: 'Peran & Pengguna',
  inventory: 'Inventaris & Gudang',
  accounting: 'Penjualan & Akuntansi',
  audit: 'Log Audit',
};

export function hasAllPermissions(
  granted: readonly string[],
  required: readonly string[],
): boolean {
  if (required.length === 0) {
    return true;
  }
  const grantedSet = new Set(granted);
  return required.every((code) => grantedSet.has(code));
}

export function hasAnyPermission(
  granted: readonly string[],
  candidates: readonly string[],
): boolean {
  if (candidates.length === 0) {
    return false;
  }
  const grantedSet = new Set(granted);
  return candidates.some((code) => grantedSet.has(code));
}

export function isOwnerProtectedPermission(code: string): boolean {
  return OWNER_PROTECTED_SET.has(code);
}
