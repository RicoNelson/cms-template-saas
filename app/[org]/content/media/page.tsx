import { getMedia } from "@/lib/data/content";
import { PageHeader } from "@/components/shared/page-header";
import { MediaGrid } from "./media-grid";

export default async function MediaPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const media = await getMedia(org);

  return (
    <div className="space-y-6">
      <PageHeader title="Media library" description="Images, video, and documents used across your content." />
      <MediaGrid data={media} />
    </div>
  );
}
