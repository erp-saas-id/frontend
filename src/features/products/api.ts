import { requestApi, requestPaginated } from '@/lib/api/client';
import type { CreateProductDto, ProductItem, ProductQueryParams, UpdateProductDto } from './types';

export const productsQueryKeys = {
  all: ['products'] as const,
  list: (params: ProductQueryParams) => ['products', params] as const,
};

export async function fetchProducts(params: ProductQueryParams = {}) {
  return requestPaginated<ProductItem>('/products', {
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      search: params.search,
      isActive: params.isActive,
    },
  });
}

export async function createProduct(dto: CreateProductDto): Promise<ProductItem> {
  return requestApi<ProductItem>('/products', { method: 'POST', body: dto });
}

export async function updateProduct(id: string, dto: UpdateProductDto): Promise<ProductItem> {
  return requestApi<ProductItem>(`/products/${id}`, { method: 'PATCH', body: dto });
}

export async function deleteProduct(id: string): Promise<{ deleted?: boolean }> {
  return requestApi<{ deleted?: boolean }>(`/products/${id}`, { method: 'DELETE' });
}
