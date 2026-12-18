export interface UserRoleBrief {
  id: string;
  name: string;
  isSystem: boolean;
}

export interface UserItem {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  roles: UserRoleBrief[];
  createdAt: string;
  updatedAt: string;
}

export interface UserDetail extends UserItem {
  permissions: string[];
}

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
  roleIds: string[];
}

export interface UpdateUserDto {
  name?: string;
  isActive?: boolean;
}
