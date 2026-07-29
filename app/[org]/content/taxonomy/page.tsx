import { getTerms } from "@/lib/data/content";
import { PageHeader } from "@/components/shared/page-header";
import { TaxonomyManager } from "./taxonomy-manager";

export default async function TaxonomyPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const terms = await getTerms(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Taxonomy" description="Organize content with categories and tags." />
      <TaxonomyManager terms={terms} />
    </div>
  );
}
