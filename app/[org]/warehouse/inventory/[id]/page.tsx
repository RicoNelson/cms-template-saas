import { notFound } from "next/navigation";
import { getLocations, getMovements, getProduct, type Product } from "@/lib/data/warehouse";
import { formatMoney } from "@/lib/data/core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/shared/status-badge";
import { Timeline, type TimelineItem } from "@/components/shared/timeline";
import { EmptyState } from "@/components/shared/empty-state";
import { BarChartCard } from "@/components/charts/bar-chart";
import { ArrowLeftRight, ClipboardList, PackageMinus, PackagePlus, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_INTENT = { in_stock: "ok", low: "warn", out: "bad" } as const;
const KIND_ICON = { inbound: PackagePlus, outbound: PackageMinus, transfer: ArrowLeftRight, adjustment: SlidersHorizontal } as const;
const KIND_LABEL = { inbound: "Inbound", outbound: "Outbound", transfer: "Transfer", adjustment: "Adjustment" } as const;

// ponytail: Product schema tracks one home location per SKU (no multi-location stock
// table), so the trend line is a deterministic wiggle around capacity that lands on the
// real current stock — good enough for a demo chart, not a real time series.
function stockTrend(product: Product) {
  const months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul"];
  const seed = product.sku.split("").reduce((n, c) => n + c.charCodeAt(0), 0);
  return months.map((month, i) => {
    if (i === months.length - 1) return { month, stock: product.stock };
    const wiggle = ((seed + i * 37) % 21) - 10;
    return { month, stock: Math.max(0, Math.round(product.capacity * 0.55) + wiggle * 4) };
  });
}

export default async function ProductDetailPage({ params }: { params: Promise<{ org: string; id: string }> }) {
  const { org, id } = await params;
  const product = await getProduct(org, id);
  if (!product) notFound();

  const [locations, movements] = await Promise.all([getLocations(org), getMovements(org)]);
  const skuMovements = movements.filter((m) => m.sku === product.sku);

  const timelineItems: TimelineItem[] = skuMovements.map((m) => ({
    id: m.id,
    title: `${KIND_LABEL[m.kind]} · ${m.qty > 0 ? "+" : "−"}${Math.abs(m.qty)}`,
    description: `${m.from} → ${m.to} · ${m.by}`,
    timestamp: new Date(m.at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    icon: KIND_ICON[m.kind],
  }));

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl tracking-tight">{product.name}</h1>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">{product.sku}</span>
              <span className="text-sm text-muted-foreground">{product.category}</span>
            </div>
          </div>
          <StatusBadge status={product.status} intent={STATUS_INTENT[product.status]} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Stock by location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {locations.map((loc) => {
              const here = loc.name === product.location ? product.stock : 0;
              const pct = Math.min(100, Math.round((here / product.capacity) * 100));
              return (
                <div key={loc.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className={cn(loc.name === product.location ? "font-medium" : "text-muted-foreground")}>{loc.name}</span>
                    <span className="font-mono text-muted-foreground">{here}</span>
                  </div>
                  <Progress
                    value={pct}
                    className={cn(
                      loc.name === product.location && product.status === "low" && "[&>[data-slot=progress-indicator]]:bg-status-warning",
                      loc.name === product.location && product.status === "out" && "[&>[data-slot=progress-indicator]]:bg-destructive"
                    )}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-y-4 text-sm">
              <dt className="text-muted-foreground">Category</dt>
              <dd className="text-right font-medium">{product.category}</dd>
              <dt className="text-muted-foreground">Unit cost</dt>
              <dd className="text-right font-mono">{formatMoney(product.unitCost)}</dd>
              <dt className="text-muted-foreground">Reorder point</dt>
              <dd className="text-right font-mono">{product.reorderPoint}</dd>
              <dt className="text-muted-foreground">Capacity</dt>
              <dd className="text-right font-mono">{product.capacity}</dd>
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent movements</CardTitle>
          </CardHeader>
          <CardContent>
            {timelineItems.length ? (
              <Timeline items={timelineItems} />
            ) : (
              <EmptyState icon={ClipboardList} title="No movements yet" />
            )}
          </CardContent>
        </Card>

        <BarChartCard
          title="Stock trend"
          description="Last 6 months"
          data={stockTrend(product)}
          xKey="month"
          series={[{ key: "stock", label: "Stock" }]}
        />
      </div>
    </div>
  );
}
