export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  minStock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface CreateProductDto {
  sku: string;
  name: string;
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  minStock: number;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  purchasePrice?: number;
  sellingPrice?: number;
  minStock?: number;
  isActive?: boolean;
}
