import { notFound } from "next/navigation";
import { format } from "date-fns";
import { getPost, getTerms } from "@/lib/data/content";
import { PageHeader } from "@/components/shared/page-header";
import { PostEditor } from "./post-editor";

export default async function PostEditorPage({ params }: { params: Promise<{ org: string; id: string }> }) {
  const { org, id } = await params;
  const [post, terms] = await Promise.all([getPost(org, id), getTerms(org)]);
  if (!post) notFound();

  const categories = terms.filter((t) => t.kind === "category").map((t) => t.name);

  return (
    <div className="space-y-6">
      <PageHeader title="Edit post" description={`Last updated ${format(new Date(post.updatedAt), "PPP")}`} />
      <PostEditor post={post} categories={categories} />
    </div>
  );
}
