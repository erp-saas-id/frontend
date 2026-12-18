export interface WarehouseItem {
  id: string;
  code: string;
  name: string;
  address: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WarehouseStockItem {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  minStock: number;
  isLowStock: boolean;
  updatedAt: string;
}

export interface CreateWarehouseDto {
  code: string;
  name: string;
  address: string;
}

export interface UpdateWarehouseDto {
  name?: string;
  address?: string;
  isActive?: boolean;
}
