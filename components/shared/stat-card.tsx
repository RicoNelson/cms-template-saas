import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";

/**
 * A row of figures reads as one instrument, not four floating boxes: a single
 * ruled band with hairline dividers, figures sharing a baseline.
 */
export function StatRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <dl
      // gap-px over a border-coloured backdrop draws the hairlines, so the rules
      // stay correct at any column count or breakpoint without nth-child rules.
      className={cn(
        "grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {children}
    </dl>
  );
}

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta?: { value: string; up: boolean };
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col gap-3 bg-card p-5 lg:p-6">
      <div className="flex items-center justify-between gap-2">
        <dt className="eyebrow">{label}</dt>
        {Icon && <Icon className="size-3.5 shrink-0 text-muted-foreground/60" />}
      </div>
      <dd className="space-y-2">
        <p className="figure text-[2rem] leading-none">{value}</p>
        {delta && (
          <p className={cn("flex items-center gap-1 text-xs", delta.up ? "text-status-good" : "text-status-serious")}>
            {delta.up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            <span className="text-muted-foreground">{delta.value}</span>
          </p>
        )}
      </dd>
    </div>
  );
}
