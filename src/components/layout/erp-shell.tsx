'use client';

import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { MeResponseData } from '@/features/auth/types';
import { useUiStore } from '@/stores/ui-store';
import { ErpSidebar } from './erp-sidebar';
import { ErpTopbar } from './erp-topbar';

export interface ErpShellProps {
  user: MeResponseData;
  children: ReactNode;
}

export function ErpShell({ user, children }: ErpShellProps) {
  const { sidebarCollapsed, mobileDrawerOpen, toggleSidebar, setMobileDrawerOpen } = useUiStore();

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className="hidden lg:block">
        <ErpSidebar
          tenantSlug={user.tenantSlug}
          permissions={user.permissions}
          collapsed={sidebarCollapsed}
        />
      </div>

      {mobileDrawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="relative flex h-full w-64 bg-[var(--bg-surface)]">
            <ErpSidebar
              tenantSlug={user.tenantSlug}
              permissions={user.permissions}
              collapsed={false}
              onNavigate={() => setMobileDrawerOpen(false)}
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Tutup menu navigasi"
              className="absolute top-2 right-2"
              onClick={() => setMobileDrawerOpen(false)}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <button
            type="button"
            aria-label="Tutup latar menu"
            className="flex-1 bg-black/45"
            onClick={() => setMobileDrawerOpen(false)}
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <ErpTopbar
          user={user}
          collapsed={sidebarCollapsed}
          onToggleDesktopSidebar={toggleSidebar}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
