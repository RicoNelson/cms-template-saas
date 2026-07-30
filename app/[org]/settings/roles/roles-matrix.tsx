"use client";

import { Fragment, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Can } from "@/components/shared/can";
import { useRole } from "@/components/shared/role-context";
import { can, PERMISSIONS, ROLES, rolePermissions, type Permission, type Role } from "@/lib/rbac";

const GROUPS = [
  { label: "Content", prefixes: ["content"] },
  { label: "CRM", prefixes: ["crm"] },
  { label: "Warehouse", prefixes: ["warehouse"] },
  { label: "Procurement", prefixes: ["procurement"] },
  { label: "Accounting", prefixes: ["accounting"] },
  { label: "Settings & access", prefixes: ["settings", "members", "roles"] },
];

function defaults(): Record<Role, Permission[]> {
  return Object.fromEntries(ROLES.map((r) => [r, rolePermissions(r)])) as Record<Role, Permission[]>;
}

export function RolesMatrix() {
  const [grants, setGrants] = useState<Record<Role, Permission[]>>(defaults);
  const { role: currentRole } = useRole();
  const editable = can(currentRole, "roles.manage");

  function toggle(role: Role, permission: Permission) {
    setGrants((prev) => {
      const has = prev[role].includes(permission);
      return { ...prev, [role]: has ? prev[role].filter((p) => p !== permission) : [...prev[role], permission] };
    });
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-56">Permission</TableHead>
              {ROLES.map((r) => (
                <TableHead key={r} className="text-center capitalize">
                  {r}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {GROUPS.map((group) => (
              <Fragment key={group.label}>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableCell colSpan={ROLES.length + 1} className="py-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {group.label}
                  </TableCell>
                </TableRow>
                {PERMISSIONS.filter((p) => group.prefixes.includes(p.split(".")[0])).map((permission) => (
                  <TableRow key={permission}>
                    <TableCell className="font-mono text-xs">{permission}</TableCell>
                    {ROLES.map((role) => {
                      const control = (
                        <Switch
                          checked={grants[role].includes(permission)}
                          disabled={role === "owner" || !editable}
                          onCheckedChange={() => toggle(role, permission)}
                          aria-label={`${permission} for ${role}`}
                        />
                      );
                      return (
                        <TableCell key={role} className="text-center">
                          {role === "owner" ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex">{control}</span>
                              </TooltipTrigger>
                              <TooltipContent>Owner always has full access</TooltipContent>
                            </Tooltip>
                          ) : (
                            control
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </Fragment>
            ))}
          </TableBody>
        </Table>
      </div>
      <Can permission="roles.manage">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setGrants(defaults())}>
            Reset to defaults
          </Button>
          <Button onClick={() => toast.success("Permissions saved (demo)")}>Save changes</Button>
        </div>
      </Can>
    </div>
  );
}
