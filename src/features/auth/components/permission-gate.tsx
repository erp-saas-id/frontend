'use client';

import type { ReactNode } from 'react';
import { hasAllPermissions } from '@/lib/permissions/catalog';
import { useSessionQuery } from '../hooks';

export interface PermissionGateProps {
  required: readonly string[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({ required, fallback = null, children }: PermissionGateProps) {
  const { data: me } = useSessionQuery();
  const granted = me?.permissions ?? [];

  if (!hasAllPermissions(granted, required)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
