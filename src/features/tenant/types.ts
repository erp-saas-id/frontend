export interface TenantProfile {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateTenantDto {
  name: string;
}

export interface DashboardProductSummary {
  id: string;
  sku: string;
  name: string;
  sellingPrice: number;
  minStock: number;
  isActive: boolean;
}

export interface DashboardInvoiceSummary {
  id: string;
  invoiceNumber: string;
  customerName: string;
  paymentMethod: string;
  status: string;
  totalAmount: number;
  issuedAt: string;
}

export interface DashboardTrialBalanceSummary {
  grandTotalDebit: number;
  grandTotalCredit: number;
  isBalanced: boolean;
}
