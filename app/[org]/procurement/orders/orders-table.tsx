"use client";

import Link from "next/link";
import { format } from "date-fns";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, selectColumn } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatMoney } from "@/lib/data/core";
import type { PurchaseOrder } from "@/lib/data/procurement";

const STATUS_INTENT = {
  draft: "neutral",
  pending_approval: "warn",
  approved: "info",
  shipped: "info",
  received: "ok",
  cancelled: "bad",
} as const;

export function OrdersTable({ data }: { data: PurchaseOrder[] }) {
  const suppliers = Array.from(new Set(data.map((o) => o.supplier)));

  const columns: ColumnDef<PurchaseOrder>[] = [
    selectColumn<PurchaseOrder>(),
    {
      accessorKey: "number",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Number" />,
      cell: ({ row }) => (
        <Link
          href={`orders/${row.original.id}`}
          className="font-mono text-xs hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {row.original.number}
        </Link>
      ),
    },
    {
      accessorKey: "supplier",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Supplier" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} intent={STATUS_INTENT[row.original.status]} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "total",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Total" />,
      cell: ({ row }) => <div className="text-right font-mono">{formatMoney(row.original.total, row.original.currency)}</div>,
    },
    {
      accessorKey: "created",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
      cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.created), "MMM d, yyyy")}</span>,
    },
    {
      accessorKey: "expected",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Expected" />,
      cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.expected), "MMM d, yyyy")}</span>,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="number"
      searchPlaceholder="Search purchase orders..."
      facets={[
        { column: "supplier", title: "Supplier", options: suppliers.map((s) => ({ label: s, value: s })) },
        {
          column: "status",
          title: "Status",
          options: [
            { label: "Draft", value: "draft" },
            { label: "Pending approval", value: "pending_approval" },
            { label: "Approved", value: "approved" },
            { label: "Shipped", value: "shipped" },
            { label: "Received", value: "received" },
            { label: "Cancelled", value: "cancelled" },
          ],
        },
      ]}
      exportName="purchase-orders"
    />
  );
}
