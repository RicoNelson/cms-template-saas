"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

export default function ContentNotFound() {
  // ponytail: useParams (not useOrg) — mirrors app/[org]/not-found.tsx, safe even if
  // this boundary ever renders outside OrgProvider.
  const params = useParams<{ org: string }>();
  const org = params?.org;

  return (
    <EmptyState
      icon={FileQuestion}
      title="Post not found"
      description="The post you're looking for doesn't exist or may have been moved."
      action={
        <Button asChild>
          <Link href={org ? `/${org}/content/posts` : "/"}>Back to posts</Link>
        </Button>
      }
    />
  );
}
