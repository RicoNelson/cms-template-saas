import { getCompanies } from "@/lib/data/crm";
import { PageHeader } from "@/components/shared/page-header";
import { CompaniesTable } from "./companies-table";

export default async function CompaniesPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const companies = await getCompanies(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Companies" description="Accounts your team is selling to." />
      <CompaniesTable data={companies} />
    </div>
  );
}
