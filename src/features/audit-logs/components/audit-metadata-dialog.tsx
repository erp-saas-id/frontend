'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatTanggalWaktu } from '@/lib/format/date';
import type { AuditLogItem } from '../types';

export function AuditMetadataDialog({
  item,
  onOpenChange,
}: {
  item: AuditLogItem | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-mono-code text-sm">
            {item ? `${item.entityType} · ${item.action}` : 'Metadata Log Audit'}
          </DialogTitle>
          <DialogDescription>
            {item
              ? `Waktu: ${formatTanggalWaktu(item.createdAt)} · Request ID: ${item.requestId ?? '-'}`
              : ''}
          </DialogDescription>
        </DialogHeader>

        <pre className="max-h-80 overflow-auto rounded border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 font-mono-code text-xs text-[var(--text-primary)]">
          {item ? JSON.stringify(item.metadata, null, 2) : ''}
        </pre>
      </DialogContent>
    </Dialog>
  );
}
