import { getMovements } from "@/lib/data/warehouse";
import { PageHeader } from "@/components/shared/page-header";
import { MovementsTable } from "./movements-table";

export default async function MovementsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const movements = await getMovements(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Movements" description="Every inbound, outbound, transfer, and adjustment logged for stock." />
      <MovementsTable data={movements} />
    </div>
  );
}
