import { formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Timeline } from "@/components/shared/timeline";
import type { Dashboard } from "@/lib/data/dashboard";

export function ActivityFeed({ activity }: { activity: Dashboard["activity"] }) {
  const items = activity.map((item) => ({
    ...item,
    timestamp: formatDistanceToNow(new Date(item.timestamp), { addSuffix: true }),
  }));
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-xl">Recent activity</CardTitle>
      </CardHeader>
      <CardContent>
        <Timeline items={items} />
      </CardContent>
    </Card>
  );
}
