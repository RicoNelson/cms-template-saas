import { Button } from "@/components/ui/button";
import { Can } from "@/components/shared/can";
import type { Permission } from "@/lib/rbac";

export function PageHeader({
  title,
  description,
  eyebrow,
  action,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: { label: string; permission?: Permission; onClick?: () => void };
}) {
  const button = action ? (
    <Button size="sm" onClick={action.onClick}>
      {action.label}
    </Button>
  ) : null;
  return (
    // A rule under the header does the work a card border was doing, without
    // boxing the page in.
    <div className="flex items-end justify-between gap-6 border-b pb-5">
      <div className="space-y-1.5">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="font-display text-[2.125rem] leading-[1.05]">{title}</h1>
        {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
      </div>
      {button && (action?.permission ? <Can permission={action.permission}>{button}</Can> : button)}
    </div>
  );
}
