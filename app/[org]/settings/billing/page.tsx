"use client";

import { toast } from "sonner";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { useOrg } from "@/components/shared/org-context";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Starter",
    price: 29,
    blurb: "For small teams getting organized.",
    features: ["Up to 5 members", "10 GB storage", "Core modules", "Community support"],
  },
  {
    name: "Growth",
    price: 79,
    blurb: "For teams that need room to move.",
    features: ["Up to 25 members", "50 GB storage", "All modules", "Priority support", "API access"],
  },
  {
    name: "Scale",
    price: 199,
    blurb: "For organizations running everything here.",
    features: ["Unlimited members", "500 GB storage", "All modules", "Dedicated support", "API access", "Audit log"],
  },
] as const;

const USAGE = [
  { label: "Members", detail: "5 of 10 seats", pct: 50 },
  { label: "Storage", detail: "12.4 GB of 50 GB", pct: 25 },
  { label: "API calls", detail: "84k of 250k this month", pct: 34 },
];

const HISTORY = [
  { date: "Jul 24, 2026", description: "Monthly subscription", amount: "$199.00" },
  { date: "Jun 24, 2026", description: "Monthly subscription", amount: "$199.00" },
  { date: "May 24, 2026", description: "Monthly subscription", amount: "$199.00" },
  { date: "Apr 24, 2026", description: "Monthly subscription", amount: "$199.00" },
  { date: "Mar 24, 2026", description: "Additional storage", amount: "$25.00" },
];

export default function BillingPage() {
  const org = useOrg();
  const current = PLANS.find((p) => p.name === org.plan) ?? PLANS[0];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Current plan</CardTitle>
          <CardDescription>Renews on August 24, 2026.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl tracking-tight">{current.name}</span>
            <span className="text-muted-foreground">${current.price}/month</span>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {USAGE.map((u) => (
              <div key={u.label} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{u.label}</span>
                  <span className="text-muted-foreground">{u.detail}</span>
                </div>
                <Progress value={u.pct} aria-label={`${u.label}: ${u.detail}`} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = plan.name === org.plan;
          return (
            <Card key={plan.name} className={cn(isCurrent && "border-primary")}>
              <CardHeader>
                <CardTitle className="font-display text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.blurb}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <p>
                  <span className="font-display text-3xl tracking-tight">${plan.price}</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </p>
                <ul className="space-y-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="size-4 text-status-good" /> {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                {isCurrent ? (
                  <Button variant="outline" className="w-full" disabled>
                    Current plan
                  </Button>
                ) : (
                  <Button
                    variant={plan.price > current.price ? "default" : "outline"}
                    className="w-full"
                    onClick={() => toast("Plan changes are disabled in the demo")}
                  >
                    {plan.price > current.price ? "Upgrade" : "Downgrade"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-xl">Billing history</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {HISTORY.map((row) => (
                <TableRow key={row.date}>
                  <TableCell className="text-muted-foreground">{row.date}</TableCell>
                  <TableCell>{row.description}</TableCell>
                  <TableCell className="text-right font-mono">{row.amount}</TableCell>
                  <TableCell className="text-right">
                    <StatusBadge status="paid" intent="ok" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
