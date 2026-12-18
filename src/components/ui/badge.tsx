import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
        success:
          'border-[var(--success-border)] bg-[var(--success-subtle)] text-[var(--accent-text)]',
        warning: 'border-[var(--warning-border)] bg-[var(--warning-subtle)] text-[var(--warning)]',
        danger: 'border-[var(--danger-border)] bg-[var(--danger-subtle)] text-[var(--danger)]',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
