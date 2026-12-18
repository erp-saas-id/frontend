import { describe, expect, it } from 'vitest';
import { formatAngka, formatRupiah, parseIntegerInput } from '@/lib/format/currency';
import { formatTanggal } from '@/lib/format/date';
import {
  ALL_PERMISSION_CODES,
  hasAllPermissions,
  hasAnyPermission,
  isOwnerProtectedPermission,
  OWNER_PROTECTED_RBAC_PERMISSIONS,
} from '@/lib/permissions/catalog';

describe('Utilitas format Rupiah & katalog permission atomik', () => {
  it('memformat integer moneter menjadi Rupiah tanpa pecahan desimal', () => {
    expect(formatRupiah(10_000_000)).toBe('Rp 10.000.000');
    expect(formatRupiah(0)).toBe('Rp 0');
    expect(formatAngka(1450)).toBe('1.450');
    expect(parseIntegerInput('25000')).toBe(25000);
    expect(parseIntegerInput('-5')).toBe(-5);
    expect(parseIntegerInput('12.5')).toBeNull();
  });

  it('memformat stempel waktu ISO menjadi tanggal Indonesia dan menangani input kosong', () => {
    expect(formatTanggal('2026-07-10T10:00:00.000Z')).toContain('2026');
    expect(formatTanggal(null)).toBe('-');
  });

  it('memvalidasi 38 permission atomik tanpa :manage dan evaluasi AND vs ANY', () => {
    expect(ALL_PERMISSION_CODES).toHaveLength(38);
    for (const code of ALL_PERMISSION_CODES) {
      expect(code.endsWith(':manage')).toBe(false);
      expect(code.split(':')).toHaveLength(3);
    }
    expect(OWNER_PROTECTED_RBAC_PERMISSIONS).toHaveLength(13);
    expect(isOwnerProtectedPermission('rbac:role:update')).toBe(true);
    expect(isOwnerProtectedPermission('inventory:product:view')).toBe(false);

    const granted = ['inventory:product:view', 'inventory:warehouse:view'];
    expect(hasAllPermissions(granted, ['inventory:product:view'])).toBe(true);
    expect(hasAllPermissions(granted, ['inventory:product:view', 'inventory:product:delete'])).toBe(
      false,
    );
    expect(hasAnyPermission(granted, ['inventory:product:view', 'accounting:report:view'])).toBe(
      true,
    );
  });
});
