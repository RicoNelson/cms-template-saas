import { describe, expect, it } from "vitest";
import { PERMISSIONS, ROLES, can, rolePermissions } from "./rbac";

describe("can", () => {
  it("owner and admin can do everything", () => {
    for (const p of PERMISSIONS) {
      expect(can("owner", p)).toBe(true);
      expect(can("admin", p)).toBe(true);
    }
  });
  it("viewer can only view", () => {
    for (const p of PERMISSIONS) expect(can("viewer", p)).toBe(p.endsWith(".view"));
  });
  it("member can edit content and crm but not approve or manage", () => {
    expect(can("member", "content.edit")).toBe(true);
    expect(can("member", "crm.edit")).toBe(true);
    expect(can("member", "procurement.approve")).toBe(false);
    expect(can("member", "members.manage")).toBe(false);
  });
  it("manager can approve procurement and accounting but not manage roles", () => {
    expect(can("manager", "procurement.approve")).toBe(true);
    expect(can("manager", "accounting.approve")).toBe(true);
    expect(can("manager", "roles.manage")).toBe(false);
  });
  it("every role's permission list is consistent with can()", () => {
    for (const r of ROLES) for (const p of PERMISSIONS) expect(rolePermissions(r).includes(p)).toBe(can(r, p));
  });
});
