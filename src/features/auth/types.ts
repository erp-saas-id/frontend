export interface RegisterTenantDto {
  tenantName: string;
  tenantSlug: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
}

export interface RegisterTenantResult {
  tenantId: string;
  slug: string;
  name: string;
  ownerUserId: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthUserSummary {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface LoginResponseData {
  user: AuthUserSummary;
}

export interface MeResponseData {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  tenantId: string;
  tenantSlug: string;
  roles: string[];
  permissions: string[];
}
