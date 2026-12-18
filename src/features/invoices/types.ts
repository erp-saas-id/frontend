export type PaymentMethod = 'cash' | 'credit';
export type InvoiceStatus = 'issued' | 'voided';

export interface InvoiceItemDetail {
  id: string;
  productId: string;
  productSku: string;
  productName: string;
  warehouseId: string;
  warehouseCode: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface InvoiceDetail {
  id: string;
  invoiceNumber: string;
  customerName: string;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  totalAmount: number;
  notes: string;
  issuedAt: string;
  voidedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  items: InvoiceItemDetail[];
}

export interface CreateInvoiceItemDto {
  productId: string;
  warehouseId: string;
  quantity: number;
  unitPrice?: number;
}

export interface CreateInvoiceDto {
  invoiceNumber?: string;
  customerName: string;
  paymentMethod: PaymentMethod;
  notes: string;
  items: CreateInvoiceItemDto[];
}

export interface InvoiceQueryParams {
  page?: number;
  limit?: number;
  status?: InvoiceStatus;
  paymentMethod?: PaymentMethod;
}
