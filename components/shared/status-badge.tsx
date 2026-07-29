import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const INTENTS = {
  ok: "bg-chart-3/15 text-chart-3 border-transparent",
  warn: "bg-chart-4/20 text-chart-4 border-transparent",
  bad: "bg-destructive/15 text-destructive border-transparent",
  info: "bg-chart-2/15 text-chart-2 border-transparent",
  neutral: "bg-muted text-muted-foreground border-transparent",
} as const;

export function StatusBadge({ status, intent = "neutral" }: { status: string; intent?: keyof typeof INTENTS }) {
  return <Badge variant="outline" className={cn("capitalize", INTENTS[intent])}>{status}</Badge>;
}
