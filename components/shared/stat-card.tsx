import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";

export function StatCard({ label, value, delta, icon: Icon }: { label: string; value: string; delta?: { value: string; up: boolean }; icon?: LucideIcon }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-6">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="font-display text-3xl tracking-tight">{value}</p>
          {delta && (
            <p className={cn("flex items-center gap-1 text-xs font-medium", delta.up ? "text-chart-3" : "text-destructive")}>
              {delta.up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
              {delta.value}
            </p>
          )}
        </div>
        {Icon && <Icon className="size-5 text-muted-foreground" />}
      </CardContent>
    </Card>
  );
}
