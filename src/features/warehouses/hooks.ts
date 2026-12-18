'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createWarehouse,
  deleteWarehouse,
  fetchWarehouseDetail,
  fetchWarehouseStocks,
  fetchWarehouses,
  updateWarehouse,
  warehousesQueryKeys,
} from './api';
import type { CreateWarehouseDto, UpdateWarehouseDto } from './types';

export function useWarehousesQuery(page = 1, limit = 20, enabled = true) {
  return useQuery({
    queryKey: warehousesQueryKeys.list(page, limit),
    queryFn: () => fetchWarehouses(page, limit),
    enabled,
  });
}

export function useWarehouseDetailQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: warehousesQueryKeys.detail(id),
    queryFn: () => fetchWarehouseDetail(id),
    enabled: enabled && Boolean(id),
  });
}

export function useWarehouseStocksQuery(warehouseId: string, page = 1, limit = 20, enabled = true) {
  return useQuery({
    queryKey: warehousesQueryKeys.stocks(warehouseId, page, limit),
    queryFn: () => fetchWarehouseStocks(warehouseId, page, limit),
    enabled: enabled && Boolean(warehouseId),
  });
}

export function useCreateWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateWarehouseDto) => createWarehouse(dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: warehousesQueryKeys.all });
    },
  });
}

export function useUpdateWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateWarehouseDto }) => updateWarehouse(id, dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: warehousesQueryKeys.all });
    },
  });
}

export function useDeleteWarehouseMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWarehouse(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: warehousesQueryKeys.all });
    },
  });
}
