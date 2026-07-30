import { notFound } from "next/navigation";
import { format } from "date-fns";
import { CheckCircle2, Circle } from "lucide-react";
import { getOrder, getSuppliers, type PurchaseOrder } from "@/lib/data/procurement";
import { formatMoney } from "@/lib/data/core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import { PoActions } from "./po-actions";

const STATUS_INTENT = {
  draft: "neutral",
  pending_approval: "warn",
  approved: "info",
  shipped: "info",
  received: "ok",
  cancelled: "bad",
} as const;

function ApprovalStepper({ approvals }: { approvals: PurchaseOrder["approvals"] }) {
  return (
    <ol>
      {approvals.map((step, i) => (
        <li key={step.step} className="flex gap-3">
          <div className="flex flex-col items-center">
            {step.state === "done" ? (
              <CheckCircle2 className="size-5 shrink-0 text-status-good" />
            ) : step.state === "current" ? (
              <span className="relative flex size-5 shrink-0 items-center justify-center">
                <span className="absolute size-2.5 animate-pulse rounded-full bg-primary" />
                <span className="size-5 rounded-full border-2 border-primary" />
              </span>
            ) : (
              <Circle className="size-5 shrink-0 text-muted-foreground/40" />
            )}
            {i < approvals.length - 1 && <div className="mt-1 w-px flex-1 bg-border" />}
          </div>
          <div className={cn("pb-6", i === approvals.length - 1 && "pb-0")}>
            <p className={cn("text-sm font-medium", step.state === "pending" && "text-muted-foreground")}>{step.step}</p>
            {step.by && step.at ? (
              <p className="text-xs text-muted-foreground">
                {step.by} · {format(new Date(step.at), "MMM d, yyyy")}
              </p>
            ) : (
              step.state === "current" && <p className="text-xs text-muted-foreground">In progress</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default async function OrderDetailPage({ params }: { params: Promise<{ org: string; id: string }> }) {
  const { org, id } = await params;
  const order = await getOrder(org, id);
  if (!order) notFound();

  const suppliers = await getSuppliers(org);
  const supplier = suppliers.find((s) => s.name === order.supplier);

  const subtotal = order.lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
  const tax = order.total - subtotal;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl tracking-tight">{order.number}</h1>
            <p className="text-sm text-muted-foreground">{order.supplier}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} intent={STATUS_INTENT[order.status]} />
            <PoActions status={order.status} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Line items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Unit price</TableHead>
                    <TableHead className="text-right">Line total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.lines.map((line) => (
                    <TableRow key={line.sku}>
                      <TableCell className="font-mono text-xs">{line.sku}</TableCell>
                      <TableCell>{line.description}</TableCell>
                      <TableCell className="text-right font-mono">{line.qty}</TableCell>
                      <TableCell className="text-right font-mono">{formatMoney(line.unitPrice, order.currency)}</TableCell>
                      <TableCell className="text-right font-mono">{formatMoney(line.qty * line.unitPrice, order.currency)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={4} className="text-right text-muted-foreground">Subtotal</TableCell>
                    <TableCell className="text-right font-mono">{formatMoney(subtotal, order.currency)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={4} className="text-right text-muted-foreground">Tax (10%)</TableCell>
                    <TableCell className="text-right font-mono">{formatMoney(tax, order.currency)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={4} className="text-right font-medium">Total</TableCell>
                    <TableCell className="text-right font-mono font-medium">{formatMoney(order.total, order.currency)}</TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval flow</CardTitle>
            </CardHeader>
            <CardContent>
              <ApprovalStepper approvals={order.approvals} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Supplier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-medium">{order.supplier}</p>
              {supplier && (
                <>
                  <p className="text-muted-foreground">{supplier.contact}</p>
                  <p className="text-muted-foreground">{supplier.email}</p>
                  <p className="text-muted-foreground">{supplier.category}</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dates</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="text-right font-mono">{format(new Date(order.created), "MMM d, yyyy")}</dd>
                <dt className="text-muted-foreground">Expected</dt>
                <dd className="text-right font-mono">{format(new Date(order.expected), "MMM d, yyyy")}</dd>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
