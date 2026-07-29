"use client";

import { format } from "date-fns";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import type { CmsPage } from "@/lib/data/content";

const columns: ColumnDef<CmsPage>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Title" />,
    cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
  },
  {
    accessorKey: "path",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Path" />,
    cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.path}</span>,
  },
  {
    accessorKey: "status",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
    cell: ({ row }) => <StatusBadge status={row.original.status} intent={row.original.status === "published" ? "ok" : "neutral"} />,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Updated" />,
    cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.updatedAt), "MMM d, yyyy")}</span>,
  },
];

export function PagesTable({ data }: { data: CmsPage[] }) {
  return <DataTable columns={columns} data={data} searchKey="title" searchPlaceholder="Search pages..." />;
}
