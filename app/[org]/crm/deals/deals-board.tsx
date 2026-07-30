"use client";

import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Kanban, type KanbanColumn } from "@/components/shared/kanban";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatMoney } from "@/lib/data/core";
import { DEAL_STAGES, type Deal } from "@/lib/data/crm";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export function DealsBoard({ deals: initialDeals }: { deals: Deal[] }) {
  const [deals, setDeals] = useState(initialDeals);

  function handleMove(dealId: string, toColumnId: string) {
    const stage = DEAL_STAGES.find((s) => s.id === toColumnId);
    const deal = deals.find((d) => d.id === dealId);
    if (!stage || !deal || deal.stage === stage.id) return;
    setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage: stage.id } : d)));
    toast.success(`${deal.name} moved to ${stage.label} (demo)`);
  }

  const columns: KanbanColumn[] = DEAL_STAGES.map((stage) => {
    const stageDeals = deals.filter((d) => d.stage === stage.id);
    const total = stageDeals.reduce((sum, d) => sum + d.value, 0);
    return {
      id: stage.id,
      label: stage.label,
      headerClassName: stage.id === "won" ? "text-status-good" : undefined,
      items: stageDeals.map((deal) => ({
        id: deal.id,
        content: (
          <div className="space-y-2">
            <p className="text-sm leading-snug font-medium">{deal.name}</p>
            <p className="text-xs text-muted-foreground">{deal.company}</p>
            <div className="flex items-center justify-between pt-1">
              <span className="font-mono text-sm">{formatMoney(deal.value)}</span>
              <Avatar size="sm">
                <AvatarFallback>{initials(deal.owner)}</AvatarFallback>
              </Avatar>
            </div>
            <p className="text-xs text-muted-foreground">{format(new Date(deal.closeDate), "MMM d, yyyy")}</p>
          </div>
        ),
      })),
      footer: (
        <p className="px-1 text-xs text-muted-foreground">
          {stageDeals.length} deal{stageDeals.length === 1 ? "" : "s"} · <span className="font-mono">{formatMoney(total)}</span>
        </p>
      ),
    };
  });

  return <Kanban columns={columns} onMove={handleMove} />;
}
