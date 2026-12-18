export interface AuditLogItem {
  id: string;
  actorId: string | null;
  entityType: string;
  entityId: string | null;
  action: string;
  requestId: string | null;
  metadata: unknown;
  createdAt: string;
}

export interface AuditLogQueryParams {
  page?: number;
  limit?: number;
  entityType?: string;
  entityId?: string;
  action?: string;
  actorId?: string;
}
