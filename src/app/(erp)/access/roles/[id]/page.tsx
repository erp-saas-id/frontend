import { RolePermissionMatrix } from '@/features/rbac/components/role-permission-matrix';

export default async function RoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RolePermissionMatrix roleId={id} />;
}
