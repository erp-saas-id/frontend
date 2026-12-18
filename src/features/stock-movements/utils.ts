import { hasAllPermissions } from '@/lib/permissions/catalog';
import type { CreateStockMovementDto, MovementType } from './types';

export const MOVEMENT_TYPES: readonly MovementType[] = ['in', 'out', 'transfer', 'adjust'];

export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  in: 'Stok Masuk',
  out: 'Stok Keluar',
  transfer: 'Transfer Antar Gudang',
  adjust: 'Penyesuaian Stok',
};

export function filterMovementTypesByPermissions(
  grantedPermissions: readonly string[],
): MovementType[] {
  return MOVEMENT_TYPES.filter((kind) =>
    hasAllPermissions(grantedPermissions, [`inventory:stock:${kind}`]),
  );
}

export function buildStockMovementPayload(values: {
  movementType: MovementType;
  productId: string;
  sourceWarehouseId?: string;
  targetWarehouseId?: string;
  quantityDelta: number;
  notes: string;
}): CreateStockMovementDto {
  const base: CreateStockMovementDto = {
    movementType: values.movementType,
    productId: values.productId,
    quantityDelta: values.quantityDelta,
    notes: values.notes.trim(),
  };

  if (values.movementType === 'in' || values.movementType === 'adjust') {
    base.targetWarehouseId = values.targetWarehouseId;
  } else if (values.movementType === 'out') {
    base.sourceWarehouseId = values.sourceWarehouseId;
  } else {
    base.sourceWarehouseId = values.sourceWarehouseId;
    base.targetWarehouseId = values.targetWarehouseId;
  }

  return base;
}
