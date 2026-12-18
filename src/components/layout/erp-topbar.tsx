'use client';

import { LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLogoutMutation } from '@/features/auth/hooks';
import type { MeResponseData } from '@/features/auth/types';
import { ThemeToggle } from './theme-toggle';

export interface ErpTopbarProps {
  user: MeResponseData;
  collapsed: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileMenu: () => void;
}

export function ErpTopbar({
  user,
  collapsed,
  onToggleDesktopSidebar,
  onOpenMobileMenu,
}: ErpTopbarProps) {
  const router = useRouter();
  const logoutMutation = useLogoutMutation();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    router.replace('/login');
    router.refresh();
  };

  return (
    <header className="flex h-14 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Buka menu navigasi"
          onClick={onOpenMobileMenu}
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex"
          aria-label={collapsed ? 'Perluas bilah samping' : 'Ciutkan bilah samping'}
          onClick={onToggleDesktopSidebar}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
        <span className="hidden text-xs text-[var(--text-secondary)] sm:inline">
          Tenant{' '}
          <strong className="font-mono-code text-[var(--text-primary)]">{user.tenantSlug}</strong>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="text-xs font-medium text-[var(--text-primary)]">{user.name}</span>
          {user.roles.map((role) => (
            <Badge key={role} tone="neutral">
              {role}
            </Badge>
          ))}
        </div>
        <ThemeToggle />
        <Button
          variant="secondary"
          size="sm"
          disabled={logoutMutation.isPending}
          onClick={handleLogout}
          aria-label="Keluar dari sesi"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Keluar</span>
        </Button>
      </div>
    </header>
  );
}
