export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export interface AccountItem {
  id: string;
  code: string;
  name: string;
  accountType: AccountType;
  isSystem: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccountQueryParams {
  page?: number;
  limit?: number;
  accountType?: AccountType;
  isActive?: boolean;
}

export interface CreateAccountDto {
  code: string;
  name: string;
  accountType: AccountType;
}

export interface UpdateAccountDto {
  code?: string;
  name?: string;
  isActive?: boolean;
}
