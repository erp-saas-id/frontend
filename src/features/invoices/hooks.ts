'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productsQueryKeys } from '@/features/products/api';
import { stockMovementsQueryKeys } from '@/features/stock-movements/api';
import { warehousesQueryKeys } from '@/features/warehouses/api';
import {
  createInvoice,
  deleteInvoice,
  fetchInvoiceDetail,
  fetchInvoices,
  invoicesQueryKeys,
  voidInvoice,
} from './api';
import type { CreateInvoiceDto, InvoiceQueryParams } from './types';

export function useInvoicesQuery(params: InvoiceQueryParams, enabled = true) {
  return useQuery({
    queryKey: invoicesQueryKeys.list(params),
    queryFn: () => fetchInvoices(params),
    enabled,
  });
}

export function useInvoiceDetailQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: invoicesQueryKeys.detail(id),
    queryFn: () => fetchInvoiceDetail(id),
    enabled: enabled && Boolean(id),
  });
}

export function useCreateInvoiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateInvoiceDto) => createInvoice(dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.lists() });
      await queryClient.invalidateQueries({ queryKey: warehousesQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: stockMovementsQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: productsQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ['journals'] });
      await queryClient.invalidateQueries({ queryKey: ['reports', 'trial-balance'] });
    },
  });
}

export function useVoidInvoiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => voidInvoice(id),
    onSuccess: async (_, id) => {
      await queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.lists() });
      await queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: warehousesQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: stockMovementsQueryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ['journals'] });
      await queryClient.invalidateQueries({ queryKey: ['reports', 'trial-balance'] });
    },
  });
}

export function useDeleteInvoiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteInvoice(id),
    onSuccess: async (_, id) => {
      await queryClient.cancelQueries({ queryKey: invoicesQueryKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.lists() });
    },
  });
}
