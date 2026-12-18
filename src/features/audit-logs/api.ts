import { requestPaginated } from '@/lib/api/client';
import type { AuditLogItem, AuditLogQueryParams } from './types';

export const auditLogsQueryKeys = {
  all: ['audit-logs'] as const,
  list: (params: AuditLogQueryParams) => ['audit-logs', params] as const,
};

export async function fetchAuditLogs(params: AuditLogQueryParams = {}) {
  return requestPaginated<AuditLogItem>('/audit-logs', {
    query: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      entityType: params.entityType,
      entityId: params.entityId,
      action: params.action,
      actorId: params.actorId,
    },
  });
}
