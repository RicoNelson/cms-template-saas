import { getAccounts } from "@/lib/data/accounting";
import { PageHeader } from "@/components/shared/page-header";
import { AccountsTable } from "./accounts-table";

export default async function AccountsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const accounts = await getAccounts(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Chart of Accounts" description="Your ledger accounts and current balances." />
      <AccountsTable data={accounts} />
    </div>
  );
}
