import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { AreaChartCard } from "@/components/charts/area-chart";
import { DonutChartCard } from "@/components/charts/donut-chart";
import { getDashboard } from "@/lib/data/dashboard";
import { getOrg } from "@/lib/data/orgs";
import { ActivityFeed } from "./activity-feed";

export default async function DashboardPage({ params }: { params: Promise<{ org: string }> }) {
  const { org: slug } = await params;
  const [org, dashboard] = await Promise.all([getOrg(slug), getDashboard(slug)]);

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" description={`How ${org?.name ?? slug} is doing right now.`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboard.stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AreaChartCard
          title="Revenue vs expenses"
          data={dashboard.revenue}
          xKey="month"
          series={[
            { key: "revenue", label: "Revenue" },
            { key: "expenses", label: "Expenses" },
          ]}
          className="lg:col-span-2"
        />
        <DonutChartCard title="Revenue by segment" data={dashboard.revenueBySegment} />
      </div>

      <ActivityFeed activity={dashboard.activity} />
    </div>
  );
}
