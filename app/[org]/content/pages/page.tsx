import { getPages } from "@/lib/data/content";
import { PageHeader } from "@/components/shared/page-header";
import { PagesTable } from "./pages-table";

export default async function PagesPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const pages = await getPages(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Pages" description="Static pages on your site." />
      <PagesTable data={pages} />
    </div>
  );
}
