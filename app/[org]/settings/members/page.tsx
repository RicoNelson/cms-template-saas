import { getMembers } from "@/lib/data/orgs";
import { MembersTable } from "./members-table";

export default async function MembersPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const members = await getMembers(org);
  return <MembersTable data={members} />;
}
