import Link from "next/link";
import { ArrowRightToLine, Store, Warehouse } from "lucide-react";
import { getLocations } from "@/lib/data/warehouse";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/shared/status-badge";

const TYPE_ICON = { warehouse: Warehouse, store: Store, transit: ArrowRightToLine } as const;
const TYPE_INTENT = { warehouse: "info", store: "neutral", transit: "info" } as const;

export default async function LocationsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const locations = await getLocations(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Locations" description="Warehouses, stores, and transit points holding stock." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {locations.map((loc) => {
          const Icon = TYPE_ICON[loc.type];
          return (
            <Card key={loc.id}>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  {loc.name}
                </CardTitle>
                <StatusBadge status={loc.type} intent={TYPE_INTENT[loc.type]} />
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{loc.address}</p>
                <p className="text-sm">
                  <span className="font-medium">{loc.skus}</span> <span className="text-muted-foreground">SKUs stocked</span>
                </p>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Utilization</span>
                    <span className="font-mono">{loc.utilization}%</span>
                  </div>
                  <Progress value={loc.utilization} />
                </div>
                <Button asChild variant="ghost" size="sm" className="w-full">
                  <Link href="inventory">View inventory</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
