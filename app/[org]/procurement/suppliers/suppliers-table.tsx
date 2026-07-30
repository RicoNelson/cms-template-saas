"use client";

import { Star } from "lucide-react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { Supplier } from "@/lib/data/procurement";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("size-3.5", i < rating ? "fill-current text-status-warning" : "text-muted-foreground/30")} />
      ))}
    </div>
  );
}

export function SuppliersTable({ data }: { data: Supplier[] }) {
  const categories = Array.from(new Set(data.map((s) => s.category)));

  const columns: ColumnDef<Supplier>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground">
            {initials(row.original.name)}
          </div>
          <div className="flex flex-col">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">{row.original.contact}</span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "rating",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Rating" />,
      cell: ({ row }) => <Stars rating={row.original.rating} />,
    },
    {
      accessorKey: "onTime",
      header: ({ column }) => <DataTableColumnHeader column={column} title="On-time" />,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="w-9 font-mono text-sm">{row.original.onTime}%</span>
          <Progress value={row.original.onTime} className="w-20" />
        </div>
      ),
    },
    {
      accessorKey: "openOrders",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Open orders" />,
      cell: ({ row }) => <span className="font-mono">{row.original.openOrders}</span>,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: () => (
        <Can permission="procurement.edit">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              toast("Supplier editing isn't wired up in this demo");
            }}
          >
            Edit
          </Button>
        </Can>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="name"
      searchPlaceholder="Search suppliers..."
      facets={[{ column: "category", title: "Category", options: categories.map((c) => ({ label: c, value: c })) }]}
      exportName="suppliers"
    />
  );
}
