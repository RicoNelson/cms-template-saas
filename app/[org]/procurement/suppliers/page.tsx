import { getSuppliers } from "@/lib/data/procurement";
import { PageHeader } from "@/components/shared/page-header";
import { SuppliersTable } from "./suppliers-table";

export default async function SuppliersPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const suppliers = await getSuppliers(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Suppliers" description="Vendors your team sources from." />
      <SuppliersTable data={suppliers} />
    </div>
  );
}
