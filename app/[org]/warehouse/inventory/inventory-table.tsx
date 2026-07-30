"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, selectColumn } from "@/components/data-table/data-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Can } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatMoney } from "@/lib/data/core";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/data/warehouse";

const STATUS_INTENT = { in_stock: "ok", low: "warn", out: "bad" } as const;

function AdjustStockDialog({ product, onAdjust }: { product: Product; onAdjust: (id: string, delta: number) => void }) {
  const [open, setOpen] = useState(false);
  const [delta, setDelta] = useState(0);

  function submit() {
    if (delta !== 0) {
      onAdjust(product.id, delta);
      toast.success("Stock adjusted (demo)");
    }
    setDelta(0);
    setOpen(false);
  }

  return (
    <Can permission="warehouse.edit">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>
            Adjust stock
          </Button>
        </DialogTrigger>
        <DialogContent onClick={(e) => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>Adjust stock — {product.sku}</DialogTitle>
            <DialogDescription>
              {product.name}. Current stock: {product.stock}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center gap-2">
            <Button type="button" variant="outline" size="icon-sm" onClick={() => setDelta((d) => d - 1)} aria-label="Decrease">
              <Minus />
            </Button>
            <Input
              type="number"
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value))}
              className="w-24 text-center font-mono"
            />
            <Button type="button" variant="outline" size="icon-sm" onClick={() => setDelta((d) => d + 1)} aria-label="Increase">
              <Plus />
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit}>Apply</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Can>
  );
}

export function InventoryTable({ data }: { data: Product[] }) {
  // ponytail: local state seeded from server data, same demo-mutation convention as
  // posts-table.tsx — Adjust stock only needs to look convincing, nothing persists.
  const [products, setProducts] = useState(data);
  const categories = Array.from(new Set(data.map((p) => p.category)));
  const locations = Array.from(new Set(data.map((p) => p.location)));

  function adjustStock(id: string, delta: number) {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const stock = Math.max(0, p.stock + delta);
        const status = stock === 0 ? "out" : stock <= p.reorderPoint ? "low" : "in_stock";
        return { ...p, stock, status };
      })
    );
  }

  const columns: ColumnDef<Product>[] = [
    selectColumn<Product>(),
    {
      accessorKey: "sku",
      header: ({ column }) => <DataTableColumnHeader column={column} title="SKU" />,
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.sku}</span>,
    },
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Product" />,
      cell: ({ row }) => (
        <Link href={`inventory/${row.original.id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
          {row.original.name}
        </Link>
      ),
    },
    {
      accessorKey: "category",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Category" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "location",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Location" />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "stock",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Stock" />,
      cell: ({ row }) => {
        const p = row.original;
        const pct = Math.min(100, Math.round((p.stock / p.capacity) * 100));
        return (
          <div className="flex items-center gap-2">
            <span className="w-10 font-mono text-sm">{p.stock}</span>
            <Progress
              value={pct}
              className={cn(
                "w-20",
                p.status === "low" && "[&>[data-slot=progress-indicator]]:bg-status-warning",
                p.status === "out" && "[&>[data-slot=progress-indicator]]:bg-destructive"
              )}
            />
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} intent={STATUS_INTENT[row.original.status]} />,
      filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
      accessorKey: "unitCost",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Unit cost" />,
      cell: ({ row }) => <div className="text-right font-mono">{formatMoney(row.original.unitCost)}</div>,
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => <AdjustStockDialog product={row.original} onAdjust={adjustStock} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      searchKey="name"
      searchPlaceholder="Search products..."
      facets={[
        { column: "category", title: "Category", options: categories.map((c) => ({ label: c, value: c })) },
        { column: "location", title: "Location", options: locations.map((l) => ({ label: l, value: l })) },
        {
          column: "status",
          title: "Status",
          options: [
            { label: "In stock", value: "in_stock" },
            { label: "Low", value: "low" },
            { label: "Out", value: "out" },
          ],
        },
      ]}
      exportName="inventory"
    />
  );
}
