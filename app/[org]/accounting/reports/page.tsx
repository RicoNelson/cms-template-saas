import { Flame, TrendingUp, Wallet } from "lucide-react";
import { getAccounts, getCashflow, getPnl } from "@/lib/data/accounting";
import { formatMoney } from "@/lib/data/core";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard, StatRow } from "@/components/shared/stat-card";
import { BarChartCard } from "@/components/charts/bar-chart";
import { AreaChartCard } from "@/components/charts/area-chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export default async function ReportsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const [pnl, cashflow, accounts] = await Promise.all([getPnl(org), getCashflow(org), getAccounts(org)]);

  // ponytail: cash on hand reads the real "Cash and cash equivalents" leaf from the chart
  // of accounts instead of a separate hardcoded stat, so Reports and Accounts can't drift.
  const cashOnHand = accounts.find((a) => a.code === "1000")?.children?.find((c) => c.name === "Cash and cash equivalents")?.balance ?? 0;
  const avgNet = cashflow.reduce((sum, c) => sum + (c.inflow - c.outflow), 0) / cashflow.length;
  const burn = avgNet < 0 ? Math.round(-avgNet) : 0;
  const runwayMonths = burn > 0 ? Math.round(cashOnHand / 100 / burn) : null;

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Profit, loss, and cash flow at a glance." />

      <Tabs defaultValue="pnl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="pnl">Profit &amp; Loss</TabsTrigger>
            <TabsTrigger value="cashflow">Cash flow</TabsTrigger>
          </TabsList>
          <Select defaultValue="6m">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6m">Last 6 months</SelectItem>
              <SelectItem value="12m">Last 12 months</SelectItem>
              <SelectItem value="ytd">Year to date</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <TabsContent value="pnl" className="space-y-4">
          <BarChartCard
            title="Income vs. expenses"
            description="Last 6 months"
            data={pnl}
            xKey="month"
            series={[
              { key: "income", label: "Income" },
              { key: "expenses", label: "Expenses" },
            ]}
            stacked
          />
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Income</TableHead>
                  <TableHead className="text-right">Expenses</TableHead>
                  <TableHead className="text-right">Net</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pnl.map((row) => {
                  const net = row.income - row.expenses;
                  return (
                    <TableRow key={row.month}>
                      <TableCell className="font-medium">{row.month}</TableCell>
                      <TableCell className="text-right font-mono">{formatMoney(row.income * 100)}</TableCell>
                      <TableCell className="text-right font-mono">{formatMoney(row.expenses * 100)}</TableCell>
                      <TableCell className={cn("text-right font-mono font-medium", net >= 0 ? "text-status-good" : "text-status-critical")}>
                        {net >= 0 ? "+" : "−"}
                        {formatMoney(Math.abs(net) * 100)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="cashflow" className="space-y-4">
          <AreaChartCard
            title="Cash inflow vs. outflow"
            description="Last 6 months"
            data={cashflow}
            xKey="month"
            series={[
              { key: "inflow", label: "Inflow" },
              { key: "outflow", label: "Outflow" },
            ]}
          />
          <StatRow className="lg:grid-cols-3">
            <StatCard label="Cash on hand" value={formatMoney(cashOnHand)} icon={Wallet} />
            <StatCard label="Burn" value={burn > 0 ? `${formatMoney(burn * 100)}/mo` : "Cash positive"} icon={Flame} />
            <StatCard label="Runway" value={runwayMonths ? `${runwayMonths} mo` : "∞"} icon={TrendingUp} />
          </StatRow>
        </TabsContent>
      </Tabs>
    </div>
  );
}
