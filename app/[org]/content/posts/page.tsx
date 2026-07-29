import { getPosts, getTerms } from "@/lib/data/content";
import { PageHeader } from "@/components/shared/page-header";
import { PostsTable } from "./posts-table";

export default async function PostsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const [posts, terms] = await Promise.all([getPosts(org), getTerms(org)]);
  const categories = terms.filter((t) => t.kind === "category").map((t) => t.name);

  return (
    <div className="space-y-6">
      <PageHeader title="Posts" description="Manage articles across your site." action={{ label: "New post", permission: "content.edit" }} />
      <PostsTable data={posts} categories={categories} />
    </div>
  );
}
