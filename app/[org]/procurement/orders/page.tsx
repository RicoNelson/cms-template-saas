import { getOrders } from "@/lib/data/procurement";
import { PageHeader } from "@/components/shared/page-header";
import { OrdersTable } from "./orders-table";

export default async function OrdersPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const orders = await getOrders(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Purchase Orders" description="Track orders from request to delivery." action={{ label: "New PO", permission: "procurement.edit" }} />
      <OrdersTable data={orders} />
    </div>
  );
}
