import type { AdminRole } from "../types/common";

export type Permission =
  | "content:write"
  | "messages:manage"
  | "users:manage"
  | "settings:manage"
  | "analytics:read"
  | "activity:read";

type RolePermissions = Record<AdminRole, Permission[] | ["*"]>;

/** Server-side role permission table. Never rely on the UI to enforce this. */
const ROLE_PERMISSIONS: RolePermissions = {
  admin: ["*"],
  editor: ["content:write", "analytics:read"],
};

export function hasPermission(role: AdminRole, permission: Permission): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) {
    return false;
  }
  if (permissions.length === 1 && permissions[0] === "*") {
    return true;
  }
  return (permissions as Permission[]).includes(permission);
}

export function getRolePermissions(role: AdminRole): Permission[] | ["*"] {
  return ROLE_PERMISSIONS[role] ?? [];
}
