import { requestApi, requestPaginated } from '@/lib/api/client';
import type { JournalEntryDetail, JournalQueryParams, TrialBalanceReport } from './types';

export const journalsQueryKeys = {
  all: ['journals'] as const,
  list: (params: JournalQueryParams) => ['journals', 'list', params] as const,
  detail: (id: string) => ['journals', 'detail', id] as const,
  trialBalance: () => ['reports', 'trial-balance'] as const,
};

export async function fetchJournalEntries(params: JournalQueryParams = {}) {
  return requestPaginated<JournalEntryDetail>('/journal-entries', {
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      referenceType: params.referenceType,
      referenceId: params.referenceId,
    },
  });
}

export async function fetchJournalEntryDetail(id: string): Promise<JournalEntryDetail> {
  return requestApi<JournalEntryDetail>(`/journal-entries/${id}`, { method: 'GET' });
}

export async function fetchTrialBalance(): Promise<TrialBalanceReport> {
  return requestApi<TrialBalanceReport>('/reports/trial-balance', { method: 'GET' });
}
