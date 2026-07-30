import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Status wears its own reserved tokens, never a chart series colour — a series
// colour standing in for "good" makes the two impossible to tell apart once a
// chart and a badge share a screen. Every step below clears 4.5:1 as text.
const INTENTS = {
  ok: "bg-status-good/10 text-status-good",
  warn: "bg-status-warning/12 text-status-warning",
  bad: "bg-status-critical/10 text-status-critical",
  info: "bg-foreground/[0.06] text-foreground/75",
  neutral: "bg-muted text-muted-foreground",
} as const;

export function StatusBadge({ status, intent = "neutral" }: { status: string; intent?: keyof typeof INTENTS }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent px-2 py-0 text-[0.6875rem] font-medium tracking-[0.04em] capitalize",
        INTENTS[intent],
      )}
    >
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
