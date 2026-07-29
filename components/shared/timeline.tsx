import type { LucideIcon } from "lucide-react";

export type TimelineItem = {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  icon?: LucideIcon;
};

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="space-y-6 border-l border-border pl-6">
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span className="absolute top-0.5 -left-[29px] flex size-5 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/30">
            {item.icon ? <item.icon className="size-3 text-primary" /> : <span className="size-1.5 rounded-full bg-primary" />}
          </span>
          <p className="text-sm font-medium">{item.title}</p>
          {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
          <time className="text-xs text-muted-foreground">{item.timestamp}</time>
        </li>
      ))}
    </ol>
  );
}
