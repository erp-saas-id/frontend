import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeftRight,
  BookOpen,
  Building2,
  ClipboardList,
  FileSpreadsheet,
  LayoutDashboard,
  Package,
  Scale,
  ShieldCheck,
  Users,
  Warehouse,
} from 'lucide-react';
import { hasAllPermissions } from '@/lib/permissions/catalog';

export interface NavItemConfig {
  label: string;
  href: string;
  icon: LucideIcon;
  requiredPermissions: readonly string[];
}

export interface NavGroupConfig {
  heading: string;
  items: readonly NavItemConfig[];
}

export const ERP_NAVIGATION_GROUPS: readonly NavGroupConfig[] = [
  {
    heading: 'Utama',
    items: [
      {
        label: 'Dasbor',
        href: '/dashboard',
        icon: LayoutDashboard,
        requiredPermissions: [],
      },
    ],
  },
  {
    heading: 'Inventaris & Gudang',
    items: [
      {
        label: 'Produk SKU',
        href: '/inventory/products',
        icon: Package,
        requiredPermissions: ['inventory:product:view'],
      },
      {
        label: 'Gudang & Stok',
        href: '/inventory/warehouses',
        icon: Warehouse,
        requiredPermissions: ['inventory:warehouse:view'],
      },
      {
        label: 'Mutasi Stok',
        href: '/inventory/movements',
        icon: ArrowLeftRight,
        requiredPermissions: ['inventory:stock:view'],
      },
    ],
  },
  {
    heading: 'Penjualan & Buku Besar',
    items: [
      {
        label: 'Faktur Penjualan',
        href: '/sales/invoices',
        icon: FileSpreadsheet,
        requiredPermissions: ['accounting:invoice:view'],
      },
      {
        label: 'Bagan Akun (COA)',
        href: '/accounting/accounts',
        icon: BookOpen,
        requiredPermissions: ['accounting:account:view'],
      },
      {
        label: 'Jurnal Umum',
        href: '/accounting/journals',
        icon: ClipboardList,
        requiredPermissions: ['accounting:journal:view'],
      },
      {
        label: 'Neraca Saldo',
        href: '/accounting/trial-balance',
        icon: Scale,
        requiredPermissions: ['accounting:report:view'],
      },
    ],
  },
  {
    heading: 'Akses & Organisasi',
    items: [
      {
        label: 'Peran & Hak Akses',
        href: '/access/roles',
        icon: ShieldCheck,
        requiredPermissions: ['rbac:role:view'],
      },
      {
        label: 'Pengguna',
        href: '/access/users',
        icon: Users,
        requiredPermissions: ['rbac:user:view'],
      },
      {
        label: 'Log Audit',
        href: '/audit-logs',
        icon: ClipboardList,
        requiredPermissions: ['audit:log:view'],
      },
      {
        label: 'Profil Perusahaan',
        href: '/settings/tenant',
        icon: Building2,
        requiredPermissions: ['tenant:profile:view'],
      },
    ],
  },
];

export function filterNavigationByPermissions(permissions: readonly string[]): NavGroupConfig[] {
  return ERP_NAVIGATION_GROUPS.map((group) => ({
    heading: group.heading,
    items: group.items.filter((item) => hasAllPermissions(permissions, item.requiredPermissions)),
  })).filter((group) => group.items.length > 0);
}
