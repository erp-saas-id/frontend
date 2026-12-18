'use client';

import { useQuery } from '@tanstack/react-query';
import {
  fetchJournalEntries,
  fetchJournalEntryDetail,
  fetchTrialBalance,
  journalsQueryKeys,
} from './api';
import type { JournalQueryParams } from './types';

export function useJournalEntriesQuery(params: JournalQueryParams, enabled = true) {
  return useQuery({
    queryKey: journalsQueryKeys.list(params),
    queryFn: () => fetchJournalEntries(params),
    enabled,
  });
}

export function useJournalEntryDetailQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: journalsQueryKeys.detail(id),
    queryFn: () => fetchJournalEntryDetail(id),
    enabled: enabled && Boolean(id),
  });
}

export function useTrialBalanceQuery(enabled = true) {
  return useQuery({
    queryKey: journalsQueryKeys.trialBalance(),
    queryFn: fetchTrialBalance,
    enabled,
  });
}
