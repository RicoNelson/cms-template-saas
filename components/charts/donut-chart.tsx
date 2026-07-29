"use client";
import { Cell, Label, Pie, PieChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export function DonutChartCard({ title, description, data, valueFormatter, className }: {
  title: string; description?: string; data: { name: string; value: number }[];
  valueFormatter?: (value: number) => string; className?: string;
}) {
  const config = Object.fromEntries(data.map((d, i) => [d.name, { label: d.name, color: `var(--chart-${(i % 5) + 1})` }])) satisfies ChartConfig;
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const format = valueFormatter ?? ((v: number) => v.toLocaleString());
  return (
    <Card className={className}>
      <CardHeader><CardTitle className="font-display text-xl">{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={4}>
              {data.map((d, i) => (
                <Cell key={d.name} fill={`var(--chart-${(i % 5) + 1})`} />
              ))}
              <Label
                content={({ viewBox }) => {
                  if (!viewBox || !("cx" in viewBox)) return null;
                  const { cx, cy } = viewBox;
                  return (
                    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={cx} y={cy} className="fill-foreground font-display text-2xl">{format(total)}</tspan>
                      <tspan x={cx} y={(cy ?? 0) + 20} className="fill-muted-foreground text-xs">Total</tspan>
                    </text>
                  );
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <ul className="mt-4 space-y-1.5">
          {data.map((d, i) => (
            <li key={d.name} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: `var(--chart-${(i % 5) + 1})` }} />
                <span className="text-muted-foreground">{d.name}</span>
              </span>
              <span className="font-mono font-medium tabular-nums">{format(d.value)}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
