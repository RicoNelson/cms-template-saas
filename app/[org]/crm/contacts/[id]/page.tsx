import { notFound } from "next/navigation";
import { getContact, getContactActivity, getDeals } from "@/lib/data/crm";
import { ContactDetail } from "./contact-detail";

export default async function ContactDetailPage({ params }: { params: Promise<{ org: string; id: string }> }) {
  const { org, id } = await params;
  const contact = await getContact(org, id);
  if (!contact) notFound();

  const [activity, deals] = await Promise.all([getContactActivity(org, id), getDeals(org)]);
  const companyDeals = deals.filter((d) => d.company === contact.company);

  return <ContactDetail contact={contact} activity={activity} deals={companyDeals} />;
}
