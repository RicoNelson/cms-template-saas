"use client";
import { can, type Permission } from "@/lib/rbac";
import { useRole } from "./role-context";
import { cloneElement, isValidElement } from "react";

export function Can({ permission, mode = "hide", children }: { permission: Permission; mode?: "hide" | "disable"; children: React.ReactNode }) {
  const { role } = useRole();
  if (can(role, permission)) return <>{children}</>;
  if (mode === "disable" && isValidElement<{ disabled?: boolean }>(children)) return cloneElement(children, { disabled: true });
  return null;
}
