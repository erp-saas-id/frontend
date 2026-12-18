export type MovementType = 'in' | 'out' | 'transfer' | 'adjust';

export interface StockMovementItem {
  id: string;
  productId: string;
  sourceWarehouseId: string | null;
  targetWarehouseId: string | null;
  movementType: MovementType;
  quantityDelta: number;
  referenceType: string | null;
  referenceId: string | null;
  notes: string;
  createdBy: string;
  createdAt: string;
}

export interface CreateStockMovementDto {
  movementType: MovementType;
  productId: string;
  sourceWarehouseId?: string;
  targetWarehouseId?: string;
  quantityDelta: number;
  notes: string;
}

export interface StockMovementQueryParams {
  page?: number;
  limit?: number;
  productId?: string;
  warehouseId?: string;
  movementType?: MovementType;
}
