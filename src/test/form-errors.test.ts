import { describe, expect, it, vi } from 'vitest';
import { ApiClientError } from '@/lib/api/client';
import { applyValidationErrors, toHookFormFieldPath } from '@/lib/api/form-errors';

describe('Pemetaan galat validasi 422 ke React Hook Form', () => {
  it('mengubah notasi indeks bracket menjadi dot notation untuk useFieldArray', () => {
    expect(toHookFormFieldPath('items[0].quantity')).toBe('items.0.quantity');
    expect(toHookFormFieldPath('adminEmail')).toBe('adminEmail');
  });

  it('memetakan setiap elemen errors 422 ke setError form', () => {
    const setError = vi.fn();
    const err = new ApiClientError({
      status: 422,
      message: 'Validation failed',
      errors: [
        { field: 'customerName', message: 'customerName wajib diisi' },
        { field: 'items[1].quantity', message: 'quantity minimal 1' },
      ],
    });

    const summary = applyValidationErrors<{
      customerName: string;
      items: Array<{ quantity: number }>;
    }>(err, setError);

    expect(summary).toBe('Validation failed');
    expect(setError).toHaveBeenCalledWith('customerName', {
      type: 'server',
      message: 'customerName wajib diisi',
    });
    expect(setError).toHaveBeenCalledWith('items.1.quantity', {
      type: 'server',
      message: 'quantity minimal 1',
    });
  });
});
