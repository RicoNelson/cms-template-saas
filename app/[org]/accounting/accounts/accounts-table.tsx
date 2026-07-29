"use client";

import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatMoney } from "@/lib/data/core";
import type { Account } from "@/lib/data/accounting";
import { cn } from "@/lib/utils";

const TYPE_INTENT = { asset: "info", liability: "warn", equity: "neutral", revenue: "ok", expense: "bad" } as const;

export function AccountsTable({ data }: { data: Account[] }) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(data.map((a) => a.code)));

  function toggle(code: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Account</TableHead>
            <TableHead>Code</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Balance</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((account) => {
            const hasChildren = !!account.children?.length;
            const isOpen = expanded.has(account.code);
            return (
              <Fragment key={account.code}>
                <TableRow>
                  <TableCell className="font-semibold">
                    <button
                      type="button"
                      onClick={() => hasChildren && toggle(account.code)}
                      disabled={!hasChildren}
                      className={cn("flex items-center gap-1.5", hasChildren ? "cursor-pointer" : "cursor-default pl-5.5")}
                    >
                      {hasChildren ? (
                        isOpen ? (
                          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                        )
                      ) : null}
                      {account.name}
                    </button>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{account.code}</TableCell>
                  <TableCell>
                    <StatusBadge status={account.type} intent={TYPE_INTENT[account.type]} />
                  </TableCell>
                  <TableCell className={cn("text-right font-mono font-semibold", account.balance < 0 && "text-destructive")}>
                    {formatMoney(account.balance)}
                  </TableCell>
                </TableRow>
                {hasChildren && isOpen
                  ? account.children!.map((child) => (
                      <TableRow key={child.code}>
                        <TableCell className="pl-8 text-muted-foreground">{child.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">{child.code}</TableCell>
                        <TableCell>
                          <StatusBadge status={child.type} intent={TYPE_INTENT[child.type]} />
                        </TableCell>
                        <TableCell className={cn("text-right font-mono", child.balance < 0 && "text-destructive")}>
                          {formatMoney(child.balance)}
                        </TableCell>
                      </TableRow>
                    ))
                  : null}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
