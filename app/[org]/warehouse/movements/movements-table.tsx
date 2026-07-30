"use client";

import { formatDistanceToNow } from "date-fns";
import { ArrowRight } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import type { Movement } from "@/lib/data/warehouse";

const KIND_INTENT = { inbound: "ok", outbound: "info", transfer: "neutral", adjustment: "warn" } as const;

export function MovementsTable({ data }: { data: Movement[] }) {
  const columns: ColumnDef<Movement>[] = [
    {
      accessorKey: "at",
      header: ({ column }) => <DataTableColumnHeader column={column} title="When" />,
      cell: ({ row }) => (
        <span className="text-muted-foreground">{formatDistanceToNow(new Date(row.original.at), { addSuffix: true })}</span>
      ),
    },
    {
      accessorKey: "kind",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Kind" />,
      cell: ({ row }) => <StatusBadge status={row.original.kind} intent={KIND_INTENT[row.original.kind]} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "sku",
      header: ({ column }) => <DataTableColumnHeader column={column} title="SKU" />,
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.sku}</span>,
    },
    {
      accessorKey: "product",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
    },
    {
      accessorKey: "qty",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Qty" />,
      cell: ({ row }) => {
        const qty = row.original.qty;
        return (
          <span className={cn("font-mono", qty < 0 ? "text-destructive" : "text-status-good")}>
            {qty > 0 ? "+" : "−"}
            {Math.abs(qty)}
          </span>
        );
      },
    },
    {
      id: "route",
      header: "From → To",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <span>{row.original.from}</span>
          <ArrowRight className="size-3.5 shrink-0" />
          <span>{row.original.to}</span>
        </div>
      ),
    },
    {
      accessorKey: "by",
      header: ({ column }) => <DataTableColumnHeader column={column} title="By" />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="product"
      searchPlaceholder="Search by product..."
      facets={[
        {
          column: "kind",
          title: "Kind",
          options: [
            { label: "Inbound", value: "inbound" },
            { label: "Outbound", value: "outbound" },
            { label: "Transfer", value: "transfer" },
            { label: "Adjustment", value: "adjustment" },
          ],
        },
      ]}
      exportName="movements"
    />
  );
}
