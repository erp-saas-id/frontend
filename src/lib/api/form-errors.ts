import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiClientError } from './client';

export function toHookFormFieldPath(backendField: string): string {
  return backendField.replaceAll(/\[(\d+)\]/g, '.$1');
}

export function applyValidationErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
): string {
  if (!(error instanceof ApiClientError)) {
    return error instanceof Error ? error.message : 'Terjadi galat yang tidak diketahui.';
  }

  if (error.status === 422 && error.errors && error.errors.length > 0) {
    for (const item of error.errors) {
      const normalizedField = toHookFormFieldPath(item.field) as Path<TFieldValues>;
      setError(normalizedField, {
        type: 'server',
        message: item.message,
      });
    }
    return error.message;
  }

  return error.message;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Permintaan gagal diproses.',
): string {
  if (error instanceof ApiClientError) {
    return error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
}
