export interface JournalLineItem {
  id: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  description: string;
}

export interface JournalEntryDetail {
  id: string;
  entryNumber: string;
  referenceType: string;
  referenceId: string | null;
  description: string;
  entryDate: string;
  createdBy: string;
  createdAt: string;
  lines: JournalLineItem[];
}

export interface JournalQueryParams {
  page?: number;
  limit?: number;
  referenceType?: string;
  referenceId?: string;
}

export interface TrialBalanceAccountRow {
  accountId: string;
  code: string;
  name: string;
  accountType: string;
  totalDebit: number;
  totalCredit: number;
  netBalance: number;
}

export interface TrialBalanceReport {
  accounts: TrialBalanceAccountRow[];
  grandTotalDebit: number;
  grandTotalCredit: number;
  isBalanced: boolean;
}
