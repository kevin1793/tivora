type PermissionAction = "read" | "write" | "manage";

export const permissionModules: Record<string, readonly PermissionAction[]> = {
  users: ["read", "write", "manage"],
  roles: ["read", "write", "manage"],
  invoices: ["read", "write", "manage"],
  inventory: ["read", "write", "manage"],
  logs: ["read"],
  patients: ["read", "write"],
} as const;

export function getAllPermissions(): string[] {
  return Object.entries(permissionModules).flatMap(([module, actions]) =>
    actions.map((action) => `${module}.${action}`)
  );
}