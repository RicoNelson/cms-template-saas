export const ROLES = ["owner", "admin", "manager", "member", "viewer"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "content.view", "content.edit", "content.publish",
  "crm.view", "crm.edit",
  "warehouse.view", "warehouse.edit",
  "procurement.view", "procurement.edit", "procurement.approve",
  "accounting.view", "accounting.edit", "accounting.approve",
  "settings.view", "settings.edit", "members.manage", "roles.manage",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const VIEWS = PERMISSIONS.filter((p) => p.endsWith(".view"));

const GRANTS: Record<Role, "all" | Permission[]> = {
  owner: "all",
  admin: "all",
  manager: [...VIEWS, "content.edit", "content.publish", "crm.edit", "warehouse.edit", "procurement.edit", "procurement.approve", "accounting.edit", "accounting.approve"],
  member: [...VIEWS, "content.edit", "crm.edit", "warehouse.edit", "procurement.edit"],
  viewer: [...VIEWS],
};

export function can(role: Role, permission: Permission): boolean {
  const grant = GRANTS[role];
  return grant === "all" || grant.includes(permission);
}

export function rolePermissions(role: Role): Permission[] {
  const grant = GRANTS[role];
  return grant === "all" ? [...PERMISSIONS] : grant;
}
