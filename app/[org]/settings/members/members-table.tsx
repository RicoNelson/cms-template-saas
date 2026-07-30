"use client";

import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { UserMinus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Can } from "@/components/shared/can";
import { useRole } from "@/components/shared/role-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { can, ROLES, type Role } from "@/lib/rbac";
import type { Member } from "@/lib/data/orgs";
import { InviteDialog } from "./invite-dialog";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export function MembersTable({ data }: { data: Member[] }) {
  // ponytail: local state seeded from server data, same demo-mutation convention
  // as the other tables — role changes and removals only live for the session.
  const [members, setMembers] = useState(data);
  const { role: currentRole } = useRole();
  const canManage = can(currentRole, "members.manage");

  function updateRole(id: string, role: Role) {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
    toast.success("Role updated (demo)");
  }

  function removeMember(id: string) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    toast.success("Member removed (demo)");
  }

  const columns: ColumnDef<Member>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar size="sm">
            <AvatarFallback>{initials(row.original.name)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">{row.original.email}</span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
      cell: ({ row }) => (
        <Select
          value={row.original.role}
          onValueChange={(r) => updateRole(row.original.id, r as Role)}
          disabled={!canManage || row.original.role === "owner"}
        >
          <SelectTrigger size="sm" className="w-32 capitalize" aria-label={`Role for ${row.original.name}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r} className="capitalize">
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} intent={row.original.status === "active" ? "ok" : "warn"} />,
    },
    {
      accessorKey: "joined",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Joined" />,
      cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.joined), "MMM d, yyyy")}</span>,
    },
    {
      id: "actions",
      cell: ({ row }) =>
        row.original.role === "owner" ? null : (
          <Can permission="members.manage">
            <div className="text-right">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${row.original.name}`}>
                    <UserMinus />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove {row.original.name}?</AlertDialogTitle>
                    <AlertDialogDescription>They will immediately lose access to this organization.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => removeMember(row.original.id)}>Remove</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Can>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl tracking-tight">Members</h2>
          <p className="text-sm text-muted-foreground">
            {members.length} {members.length === 1 ? "person has" : "people have"} access to this organization.
          </p>
        </div>
        <Can permission="members.manage">
          <InviteDialog />
        </Can>
      </div>
      <DataTable columns={columns} data={members} searchKey="name" searchPlaceholder="Search members..." exportName="members" />
    </div>
  );
}
