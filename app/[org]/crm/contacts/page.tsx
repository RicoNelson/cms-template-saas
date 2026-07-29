import { getContacts } from "@/lib/data/crm";
import { PageHeader } from "@/components/shared/page-header";
import { ContactsTable } from "./contacts-table";

export default async function ContactsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const contacts = await getContacts(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Contacts" description="People at the companies you sell to." />
      <ContactsTable data={contacts} />
    </div>
  );
}
