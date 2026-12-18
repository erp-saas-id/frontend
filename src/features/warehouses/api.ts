import { requestApi, requestPaginated } from '@/lib/api/client';
import type {
  CreateWarehouseDto,
  UpdateWarehouseDto,
  WarehouseItem,
  WarehouseStockItem,
} from './types';

export const warehousesQueryKeys = {
  all: ['warehouses'] as const,
  list: (page: number, limit: number) => ['warehouses', 'list', { page, limit }] as const,
  detail: (id: string) => ['warehouses', 'detail', id] as const,
  stocks: (warehouseId: string, page: number, limit: number) =>
    ['warehouses', 'stocks', warehouseId, { page, limit }] as const,
};

export async function fetchWarehouses(page = 1, limit = 20) {
  return requestPaginated<WarehouseItem>('/warehouses', {
    query: { page, limit },
  });
}

export async function fetchWarehouseDetail(id: string): Promise<WarehouseItem> {
  return requestApi<WarehouseItem>(`/warehouses/${id}`, { method: 'GET' });
}

export async function fetchWarehouseStocks(warehouseId: string, page = 1, limit = 20) {
  return requestPaginated<WarehouseStockItem>(`/warehouses/${warehouseId}/stocks`, {
    query: { page, limit },
  });
}

export async function createWarehouse(dto: CreateWarehouseDto): Promise<WarehouseItem> {
  return requestApi<WarehouseItem>('/warehouses', { method: 'POST', body: dto });
}

export async function updateWarehouse(id: string, dto: UpdateWarehouseDto): Promise<WarehouseItem> {
  return requestApi<WarehouseItem>(`/warehouses/${id}`, { method: 'PATCH', body: dto });
}

export async function deleteWarehouse(id: string): Promise<{ deleted?: boolean }> {
  return requestApi<{ deleted?: boolean }>(`/warehouses/${id}`, { method: 'DELETE' });
}
