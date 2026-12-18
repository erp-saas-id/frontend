import { requestApi, requestPaginated } from '@/lib/api/client';
import type { CreateInvoiceDto, InvoiceDetail, InvoiceQueryParams } from './types';

export const invoicesQueryKeys = {
  all: ['invoices'] as const,
  lists: () => ['invoices', 'list'] as const,
  list: (params: InvoiceQueryParams) => ['invoices', 'list', params] as const,
  detail: (id: string) => ['invoices', 'detail', id] as const,
};

export async function fetchInvoices(params: InvoiceQueryParams = {}) {
  return requestPaginated<InvoiceDetail>('/invoices', {
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      status: params.status,
      paymentMethod: params.paymentMethod,
    },
  });
}

export async function fetchInvoiceDetail(id: string): Promise<InvoiceDetail> {
  return requestApi<InvoiceDetail>(`/invoices/${id}`, { method: 'GET' });
}

export async function createInvoice(dto: CreateInvoiceDto): Promise<InvoiceDetail> {
  return requestApi<InvoiceDetail>('/invoices', { method: 'POST', body: dto });
}

export async function voidInvoice(id: string): Promise<InvoiceDetail> {
  return requestApi<InvoiceDetail>(`/invoices/${id}/void`, { method: 'POST' });
}

export async function deleteInvoice(id: string): Promise<{ deleted?: boolean }> {
  return requestApi<{ deleted?: boolean }>(`/invoices/${id}`, { method: 'DELETE' });
}
