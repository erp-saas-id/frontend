import { requestApi, requestPaginated } from '@/lib/api/client';
import type { CreateStockMovementDto, StockMovementItem, StockMovementQueryParams } from './types';

export const stockMovementsQueryKeys = {
  all: ['stock-movements'] as const,
  list: (params: StockMovementQueryParams) => ['stock-movements', params] as const,
};

export async function fetchStockMovements(params: StockMovementQueryParams = {}) {
  return requestPaginated<StockMovementItem>('/stock-movements', {
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      productId: params.productId,
      warehouseId: params.warehouseId,
      movementType: params.movementType,
    },
  });
}

export async function createStockMovement(dto: CreateStockMovementDto): Promise<StockMovementItem> {
  return requestApi<StockMovementItem>('/stock-movements', { method: 'POST', body: dto });
}

export async function deleteStockMovement(id: string): Promise<{ deleted?: boolean }> {
  return requestApi<{ deleted?: boolean }>(`/stock-movements/${id}`, { method: 'DELETE' });
}
