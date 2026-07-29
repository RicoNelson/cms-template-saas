"use client";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export function AreaChartCard({ title, description, data, xKey, series, className }: {
  title: string; description?: string; data: Record<string, unknown>[]; xKey: string;
  series: { key: string; label: string }[]; className?: string;
}) {
  const config = Object.fromEntries(series.map((s, i) => [s.key, { label: s.label, color: `var(--chart-${i + 1})` }])) satisfies ChartConfig;
  return (
    <Card className={className}>
      <CardHeader><CardTitle className="font-display text-xl">{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-64 w-full">
          <AreaChart data={data} margin={{ left: 0, right: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey={xKey} tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip content={<ChartTooltipContent />} />
            {series.map((s, i) => (
              <Area key={s.key} dataKey={s.key} type="natural" fill={`var(--chart-${i + 1})`} fillOpacity={0.12} stroke={`var(--chart-${i + 1})`} strokeWidth={2} />
            ))}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
