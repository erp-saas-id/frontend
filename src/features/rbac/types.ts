export interface PermissionItem {
  id: string;
  code: string;
  module: string;
  resource: string;
  action: string;
  description: string;
}

export interface RoleSummary {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoleDetail extends RoleSummary {
  permissions: PermissionItem[];
}

export interface CreateRoleDto {
  name: string;
  description: string;
  permissionIds: string[];
}

export interface UpdateRoleDto {
  name?: string;
  description?: string;
}

export interface PermissionModuleGroup {
  module: string;
  label: string;
  items: PermissionItem[];
}
