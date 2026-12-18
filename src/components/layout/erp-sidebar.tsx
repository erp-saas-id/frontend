'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { filterNavigationByPermissions } from './nav-config';

export interface ErpSidebarProps {
  tenantSlug: string;
  permissions: readonly string[];
  collapsed: boolean;
  onNavigate?: () => void;
}

export function ErpSidebar({ tenantSlug, permissions, collapsed, onNavigate }: ErpSidebarProps) {
  const pathname = usePathname();
  const groups = filterNavigationByPermissions(permissions);

  return (
    <aside
      aria-label="Navigasi modul ERP"
      className={cn(
        'flex h-full flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-all',
        collapsed ? 'w-16' : 'w-64',
      )}
    >
      <div className="flex h-14 items-center border-b border-[var(--border-hairline)] px-4">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2 font-semibold text-[var(--text-primary)]"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--accent)] bg-[var(--accent-subtle)] font-mono-code text-xs text-[var(--accent-text)]">
            E
          </span>
          {!collapsed ? (
            <span className="truncate font-mono-code text-xs uppercase tracking-tight">
              {tenantSlug}
            </span>
          ) : null}
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        {groups.map((group) => (
          <div key={group.heading}>
            {!collapsed ? (
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wide text-[var(--text-muted)] uppercase">
                {group.heading}
              </p>
            ) : null}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex min-h-11 sm:min-h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors',
                        active
                          ? 'bg-[var(--accent-subtle)] font-semibold text-[var(--accent-text)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
