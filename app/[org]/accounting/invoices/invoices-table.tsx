"use client";

import Link from "next/link";
import { format } from "date-fns";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, selectColumn } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatMoney } from "@/lib/data/core";
import { invoiceTotals, type Invoice } from "@/lib/data/accounting";
import { cn } from "@/lib/utils";

const STATUS_INTENT = { draft: "neutral", sent: "info", paid: "ok", overdue: "bad" } as const;

export function InvoicesTable({ data }: { data: Invoice[] }) {
  const columns: ColumnDef<Invoice>[] = [
    selectColumn<Invoice>(),
    {
      accessorKey: "number",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Number" />,
      cell: ({ row }) => (
        <Link href={`invoices/${row.original.id}`} className="font-mono text-xs hover:underline" onClick={(e) => e.stopPropagation()}>
          {row.original.number}
        </Link>
      ),
    },
    {
      accessorKey: "client",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Client" />,
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} intent={STATUS_INTENT[row.original.status]} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "issued",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Issued" />,
      cell: ({ row }) => <span className="text-muted-foreground">{format(new Date(row.original.issued), "MMM d, yyyy")}</span>,
    },
    {
      accessorKey: "due",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Due" />,
      cell: ({ row }) => (
        <span className={cn(row.original.status === "overdue" ? "text-destructive" : "text-muted-foreground")}>
          {format(new Date(row.original.due), "MMM d, yyyy")}
        </span>
      ),
    },
    {
      id: "total",
      accessorFn: (row) => invoiceTotals(row).total,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Total" />,
      cell: ({ row }) => <div className="text-right font-mono">{formatMoney(row.getValue<number>("total"))}</div>,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="client"
      searchPlaceholder="Search invoices..."
      facets={[
        {
          column: "status",
          title: "Status",
          options: [
            { label: "Draft", value: "draft" },
            { label: "Sent", value: "sent" },
            { label: "Paid", value: "paid" },
            { label: "Overdue", value: "overdue" },
          ],
        },
      ]}
      exportName="invoices"
    />
  );
}
