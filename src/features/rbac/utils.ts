import { PERMISSION_MODULE_LABELS } from '@/lib/permissions/catalog';
import type { PermissionItem, PermissionModuleGroup } from './types';

const MODULE_ORDER = ['tenant', 'rbac', 'inventory', 'accounting', 'audit'];

export function groupPermissionsByModule(
  permissions: readonly PermissionItem[],
): PermissionModuleGroup[] {
  const buckets = new Map<string, PermissionItem[]>();

  for (const perm of permissions) {
    const existing = buckets.get(perm.module);
    if (existing) {
      existing.push(perm);
    } else {
      buckets.set(perm.module, [perm]);
    }
  }

  const orderedKeys = [...buckets.keys()].sort((a, b) => {
    const ia = MODULE_ORDER.indexOf(a);
    const ib = MODULE_ORDER.indexOf(b);
    const ra = ia === -1 ? 999 : ia;
    const rb = ib === -1 ? 999 : ib;
    return ra - rb || a.localeCompare(b);
  });

  return orderedKeys.map((moduleKey) => ({
    module: moduleKey,
    label: PERMISSION_MODULE_LABELS[moduleKey] ?? moduleKey,
    items: (buckets.get(moduleKey) ?? []).toSorted((a, b) => a.code.localeCompare(b.code)),
  }));
}
