import { AlertTriangle, Clock, PiggyBank, Receipt } from "lucide-react";
import { getInvoices, invoiceTotals, type Invoice } from "@/lib/data/accounting";
import { formatMoney } from "@/lib/data/core";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { InvoicesTable } from "./invoices-table";

// ponytail: "this month" is derived from the most-recently-issued invoice in the fixture,
// not wall-clock Date.now() — keeps the stat meaningful regardless of when the demo runs.
function computeStats(invoices: Invoice[]) {
  const outstanding = invoices.filter((i) => i.status === "sent" || i.status === "overdue");
  const overdue = invoices.filter((i) => i.status === "overdue");
  const paid = invoices.filter((i) => i.status === "paid");
  const latestMonth = invoices.reduce((max, i) => (i.issued > max ? i.issued : max), "").slice(0, 7);
  const paidThisMonth = paid.filter((i) => i.issued.startsWith(latestMonth));
  const avgDaysToPay = paid.length
    ? Math.round(paid.reduce((sum, i) => sum + (new Date(i.due).getTime() - new Date(i.issued).getTime()) / 86_400_000, 0) / paid.length)
    : 0;

  return {
    outstanding: outstanding.reduce((sum, i) => sum + invoiceTotals(i).total, 0),
    overdue: overdue.reduce((sum, i) => sum + invoiceTotals(i).total, 0),
    paidThisMonth: paidThisMonth.reduce((sum, i) => sum + invoiceTotals(i).total, 0),
    avgDaysToPay,
  };
}

export default async function InvoicesPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const invoices = await getInvoices(org);
  const stats = computeStats(invoices);

  return (
    <div className="space-y-6">
      <PageHeader title="Invoices" description="Bill clients and track receivables." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Outstanding" value={formatMoney(stats.outstanding)} icon={Receipt} />
        <StatCard label="Overdue" value={formatMoney(stats.overdue)} icon={AlertTriangle} />
        <StatCard label="Paid this month" value={formatMoney(stats.paidThisMonth)} icon={PiggyBank} />
        <StatCard label="Avg. days to pay" value={`${stats.avgDaysToPay} days`} icon={Clock} />
      </div>
      <InvoicesTable data={invoices} />
    </div>
  );
}
