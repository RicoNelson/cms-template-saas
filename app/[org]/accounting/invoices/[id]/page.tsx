import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { getInvoice, invoiceTotals } from "@/lib/data/accounting";
import { getOrg } from "@/lib/data/orgs";
import { formatMoney } from "@/lib/data/core";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { InvoiceActions } from "./invoice-actions";

const STATUS_INTENT = { draft: "neutral", sent: "info", paid: "ok", overdue: "bad" } as const;

export default async function InvoiceDetailPage({ params }: { params: Promise<{ org: string; id: string }> }) {
  const { org, id } = await params;
  const invoice = await getInvoice(org, id);
  if (!invoice) notFound();

  const orgInfo = await getOrg(org);
  const { subtotal, tax, total } = invoiceTotals(invoice);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/${org}/accounting/invoices`}>
            <ArrowLeft /> Back to invoices
          </Link>
        </Button>
        <div className="flex items-center gap-3">
          <StatusBadge status={invoice.status} intent={STATUS_INTENT[invoice.status]} />
          <InvoiceActions status={invoice.status} />
        </div>
      </div>

      <Card className="print:border-0 print:shadow-none print:ring-0">
        <CardContent className="space-y-8 p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-2xl tracking-tight">{orgInfo?.name ?? "Folio"}</p>
              <p className="mt-1 text-sm font-medium tracking-widest text-muted-foreground uppercase">Invoice</p>
            </div>
            <p className="font-mono text-sm text-muted-foreground">{invoice.number}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">From</p>
              <p className="font-medium">{orgInfo?.name ?? "Folio"}</p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Bill to</p>
              <p className="font-medium">{invoice.client}</p>
              <p className="text-sm text-muted-foreground">{invoice.clientAddress}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4 text-sm sm:grid-cols-4">
            <div>
              <p className="text-muted-foreground">Invoice number</p>
              <p className="font-mono font-medium">{invoice.number}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Issued</p>
              <p className="font-medium">{format(new Date(invoice.issued), "MMM d, yyyy")}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Due</p>
              <p className={cn("font-medium", invoice.status === "overdue" && "text-destructive")}>
                {format(new Date(invoice.due), "MMM d, yyyy")}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Status</p>
              <StatusBadge status={invoice.status} intent={STATUS_INTENT[invoice.status]} />
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.lines.map((line, i) => (
                  <TableRow key={i}>
                    <TableCell>{line.description}</TableCell>
                    <TableCell className="text-right font-mono">{line.qty}</TableCell>
                    <TableCell className="text-right font-mono">{formatMoney(line.rate)}</TableCell>
                    <TableCell className="text-right font-mono">{formatMoney(line.qty * line.rate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono">{formatMoney(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Tax ({Math.round(invoice.taxRate * 100)}%)</span>
                <span className="font-mono">{formatMoney(tax)}</span>
              </div>
              <div className="flex items-center justify-between border-t pt-2">
                <span className="font-display text-2xl">Total</span>
                <span className="font-mono font-display text-2xl">{formatMoney(total)}</span>
              </div>
            </div>
          </div>

          <p className="border-t pt-4 text-xs text-muted-foreground">
            Thank you for your business. Payment is due within the terms noted above — please reference {invoice.number} in your remittance.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
