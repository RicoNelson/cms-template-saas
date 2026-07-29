import { Boxes, PackageX, TriangleAlert, Wallet } from "lucide-react";
import { getInventory } from "@/lib/data/warehouse";
import { formatMoney } from "@/lib/data/core";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { InventoryTable } from "./inventory-table";

export default async function InventoryPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const products = await getInventory(org);

  const stockValue = products.reduce((sum, p) => sum + p.stock * p.unitCost, 0);
  const low = products.filter((p) => p.status === "low").length;
  const out = products.filter((p) => p.status === "out").length;

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" description="Stock levels across every SKU your team tracks." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total SKUs" value={String(products.length)} icon={Boxes} />
        <StatCard label="Stock value" value={formatMoney(stockValue)} icon={Wallet} />
        <StatCard label="Low stock" value={String(low)} icon={TriangleAlert} />
        <StatCard label="Out of stock" value={String(out)} icon={PackageX} />
      </div>

      <InventoryTable data={products} />
    </div>
  );
}
