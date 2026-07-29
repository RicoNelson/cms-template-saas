"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { formatMoney } from "@/lib/data/core";
import type { Company } from "@/lib/data/crm";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export function CompaniesTable({ data }: { data: Company[] }) {
  const industries = Array.from(new Set(data.map((c) => c.industry)));

  const columns: ColumnDef<Company>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground">
            {initials(row.original.name)}
          </div>
          <span className="font-medium">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "domain",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Domain" />,
      cell: ({ row }) => <span className="font-mono text-xs text-muted-foreground">{row.original.domain}</span>,
    },
    {
      accessorKey: "industry",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Industry" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "size",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Size" />,
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.size}</span>,
    },
    {
      accessorKey: "deals",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Open deals" />,
    },
    {
      accessorKey: "value",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Pipeline value" />,
      cell: ({ row }) => <div className="text-right font-mono">{formatMoney(row.original.value)}</div>,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="name"
      searchPlaceholder="Search companies..."
      facets={[{ column: "industry", title: "Industry", options: industries.map((i) => ({ label: i, value: i })) }]}
      exportName="companies"
    />
  );
}
