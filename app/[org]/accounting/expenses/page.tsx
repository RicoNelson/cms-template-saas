import { getExpenses } from "@/lib/data/accounting";
import { PageHeader } from "@/components/shared/page-header";
import { ExpensesTable } from "./expenses-table";

export default async function ExpensesPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const expenses = await getExpenses(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Expenses" description="Track spend across vendors and categories." />
      <ExpensesTable data={expenses} />
    </div>
  );
}
