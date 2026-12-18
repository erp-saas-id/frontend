'use client';

import { ArrowLeft, Ban, BookOpen, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useSessionQuery } from '@/features/auth/hooks';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useDeleteInvoiceMutation, useInvoiceDetailQuery, useVoidInvoiceMutation } from '../hooks';
import { INVOICE_STATUS_LABELS, PAYMENT_METHOD_LABELS } from '../utils';
import { InvoiceDetailItemsCard } from './invoice-detail-items-card';

export function InvoiceDetailView({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const { notify } = useToast();
  const { data: me } = useSessionQuery();
  const perms = me?.permissions ?? [];

  const canView = hasAllPermissions(perms, ['accounting:invoice:view']);
  const canVoid = hasAllPermissions(perms, ['accounting:invoice:void']);
  const canViewJournal = hasAllPermissions(perms, ['accounting:journal:view']);

  const detailQuery = useInvoiceDetailQuery(invoiceId, canView);
  const voidMutation = useVoidInvoiceMutation();
  const deleteMutation = useDeleteInvoiceMutation();

  const [confirmVoid, setConfirmVoid] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!canView) {
    return (
      <Alert tone="warning">
        Akun Anda tidak memegang izin{' '}
        <span className="font-mono-code">accounting:invoice:view</span>.
      </Alert>
    );
  }
  if (detailQuery.isLoading) return <Skeleton className="h-72 w-full" />;
  if (!detailQuery.data) return <Alert tone="error">Faktur penjualan tidak ditemukan.</Alert>;

  const inv = detailQuery.data;

  const handleVoid = async () => {
    try {
      await voidMutation.mutateAsync(inv.id);
      notify({ title: `Faktur ${inv.invoiceNumber} dibatalkan (void)`, tone: 'success' });
      setConfirmVoid(false);
    } catch (error) {
      notify({
        title: 'Gagal membatalkan faktur',
        description: getApiErrorMessage(error),
        tone: 'error',
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(inv.id);
      notify({ title: `Faktur ${inv.invoiceNumber} dihapus`, tone: 'success' });
      router.replace('/sales/invoices');
    } catch (error) {
      notify({
        title: 'Gagal menghapus faktur',
        description: getApiErrorMessage(error),
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/sales/invoices"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Daftar Faktur
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="font-mono-code text-2xl font-semibold text-[var(--text-primary)]">
              {inv.invoiceNumber}
            </h1>
            <Badge tone={inv.status === 'voided' ? 'danger' : 'success'}>
              {INVOICE_STATUS_LABELS[inv.status] ?? inv.status}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {inv.customerName} · {PAYMENT_METHOD_LABELS[inv.paymentMethod]}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canViewJournal ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={`/accounting/journals?referenceId=${inv.id}`}>
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Lihat Jurnal Terkait
              </Link>
            </Button>
          ) : null}
          {canVoid && inv.status === 'issued' ? (
            <Button variant="danger" size="sm" onClick={() => setConfirmVoid(true)}>
              <Ban className="h-3.5 w-3.5" aria-hidden="true" />
              Batalkan Faktur (Void)
            </Button>
          ) : null}
          {canVoid && inv.status === 'voided' ? (
            <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Hapus Faktur
            </Button>
          ) : null}
        </div>
      </div>

      <InvoiceDetailItemsCard
        items={inv.items}
        totalAmount={inv.totalAmount}
        issuedAt={inv.issuedAt}
      />

      <ConfirmDialog
        open={confirmVoid}
        onOpenChange={setConfirmVoid}
        title={`Batalkan faktur ${inv.invoiceNumber}?`}
        description="Aksi void mengembalikan stok ke gudang dan membuat jurnal pembalik double-entry secara atomik."
        confirmLabel="Ya, Batalkan Faktur"
        isDanger
        isPending={voidMutation.isPending}
        onConfirm={handleVoid}
      />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Hapus faktur ${inv.invoiceNumber}?`}
        description="Faktur yang sudah berstatus voided akan dihapus lunak dari daftar aktif."
        confirmLabel="Hapus Faktur"
        isDanger
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
