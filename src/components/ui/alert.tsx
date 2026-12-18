import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: 'neutral' | 'error' | 'warning' | 'success';
}

export function Alert({ className, tone = 'neutral', ...props }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        'rounded-md border px-3.5 py-2.5 text-sm leading-5',
        tone === 'neutral' &&
          'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]',
        tone === 'error' &&
          'border-[var(--danger-border)] bg-[var(--danger-subtle)] text-[var(--danger)]',
        tone === 'warning' &&
          'border-[var(--warning-border)] bg-[var(--warning-subtle)] text-[var(--warning)]',
        tone === 'success' &&
          'border-[var(--success-border)] bg-[var(--success-subtle)] text-[var(--accent-text)]',
        className,
      )}
      {...props}
    />
  );
}
