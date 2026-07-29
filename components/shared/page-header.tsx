import { Button } from "@/components/ui/button";
import { Can } from "@/components/shared/can";
import type { Permission } from "@/lib/rbac";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { label: string; permission?: Permission; onClick?: () => void };
}) {
  const button = action ? <Button onClick={action.onClick}>{action.label}</Button> : null;
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <h1 className="font-display text-3xl tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {button && (action?.permission ? <Can permission={action.permission}>{button}</Can> : button)}
    </div>
  );
}
