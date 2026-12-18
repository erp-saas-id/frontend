'use client';

import { useQuery } from '@tanstack/react-query';
import { auditLogsQueryKeys, fetchAuditLogs } from './api';
import type { AuditLogQueryParams } from './types';

export function useAuditLogsQuery(params: AuditLogQueryParams, enabled = true) {
  return useQuery({
    queryKey: auditLogsQueryKeys.list(params),
    queryFn: () => fetchAuditLogs(params),
    enabled,
  });
}
