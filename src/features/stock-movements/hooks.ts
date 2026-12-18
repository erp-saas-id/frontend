'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productsQueryKeys } from '@/features/products/api';
import { warehousesQueryKeys } from '@/features/warehouses/api';
import {
  createStockMovement,
  deleteStockMovement,
  fetchStockMovements,
  stockMovementsQueryKeys,
} from './api';
import type { CreateStockMovementDto, StockMovementQueryParams } from './types';

export function useStockMovementsQuery(params: StockMovementQueryParams, enabled = true) {
  return useQuery({
    queryKey: stockMovementsQueryKeys.list(params),
    queryFn: () => fetchStockMovements(params),
    enabled,
  });
}

export function useCreateStockMovementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateStockMovementDto) => createStockMovement(dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: stockMovementsQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: warehousesQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });
    },
  });
}

export function useDeleteStockMovementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteStockMovement(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: stockMovementsQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: warehousesQueryKeys.all });
    },
  });
}
