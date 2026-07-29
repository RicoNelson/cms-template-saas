import { getDeals } from "@/lib/data/crm";
import { PageHeader } from "@/components/shared/page-header";
import { DealsBoard } from "./deals-board";

export default async function DealsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const deals = await getDeals(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Deals" description="Track opportunities from qualified to won." action={{ label: "New deal", permission: "crm.edit" }} />
      <DealsBoard deals={deals} />
    </div>
  );
}
