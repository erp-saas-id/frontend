'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/toast-context';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FieldError } from '@/components/ui/field-error';
import { Input, SelectInput } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { applyValidationErrors } from '@/lib/api/form-errors';
import { useCreateAccountMutation, useUpdateAccountMutation } from '../hooks';
import { ACCOUNT_TYPE_LABELS, type AccountFormValues, accountFormSchema } from '../schemas';
import type { AccountItem, AccountType } from '../types';

export function AccountFormDialog({
  open,
  onOpenChange,
  editingAccount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAccount: AccountItem | null;
}) {
  const { notify } = useToast();
  const createMutation = useCreateAccountMutation();
  const updateMutation = useUpdateAccountMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: { code: '', name: '', accountType: 'expense', isActive: true },
  });

  useEffect(() => {
    if (open) {
      setFormError(null);
      reset({
        code: editingAccount?.code ?? '',
        name: editingAccount?.name ?? '',
        accountType: editingAccount?.accountType ?? 'expense',
        isActive: editingAccount?.isActive ?? true,
      });
    }
  }, [editingAccount, open, reset]);

  const isSystem = Boolean(editingAccount?.isSystem);
  const isPending = createMutation.isPending || updateMutation.isPending;
  const isActive = watch('isActive');

  const onSubmit = async (values: AccountFormValues) => {
    setFormError(null);
    try {
      if (editingAccount) {
        await updateMutation.mutateAsync({
          id: editingAccount.id,
          dto: isSystem
            ? { name: values.name }
            : { code: values.code, name: values.name, isActive: values.isActive },
        });
        notify({ title: 'Akun COA berhasil diperbarui', tone: 'success' });
      } else {
        await createMutation.mutateAsync({
          code: values.code,
          name: values.name,
          accountType: values.accountType,
        });
        notify({ title: 'Akun COA baru ditambahkan', tone: 'success' });
      }
      onOpenChange(false);
    } catch (error) {
      setFormError(applyValidationErrors(error, setError));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editingAccount ? 'Ubah Akun COA' : 'Tambah Akun COA'}</DialogTitle>
          <DialogDescription>
            Empat akun sistem awal (1001, 1002, 1003, 4001) melindungi kode dan status aktifnya.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <div className="space-y-1.5">
            <Label htmlFor="coa-code">Kode Akun</Label>
            <Input
              id="coa-code"
              className="font-mono-code"
              disabled={isSystem}
              placeholder="5001"
              {...register('code')}
            />
            <FieldError message={errors.code?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="coa-name">Nama Akun</Label>
            <Input id="coa-name" placeholder="Beban Operasional" {...register('name')} />
            <FieldError message={errors.name?.message} />
          </div>

          {!editingAccount ? (
            <div className="space-y-1.5">
              <Label htmlFor="coa-type">Tipe Akun</Label>
              <SelectInput id="coa-type" {...register('accountType')}>
                {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((key) => (
                  <option key={key} value={key}>
                    {ACCOUNT_TYPE_LABELS[key]}
                  </option>
                ))}
              </SelectInput>
            </div>
          ) : null}

          {editingAccount ? (
            <div className="flex items-center justify-between rounded border border-[var(--border-hairline)] px-3 py-2">
              <Label htmlFor="coa-active">Status Akun Aktif</Label>
              <Switch
                id="coa-active"
                disabled={isSystem}
                checked={isActive}
                onCheckedChange={(val) => setValue('isActive', val)}
              />
            </div>
          ) : null}

          <DialogFooter>
            <Button variant="secondary" disabled={isPending} onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Menyimpan...' : 'Simpan Akun'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
