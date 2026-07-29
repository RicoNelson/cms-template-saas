"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

export default function OrgNotFound() {
  // ponytail: useParams (not useOrg) — this boundary also renders when the
  // org slug itself is invalid, i.e. outside OrgProvider, so it can't rely
  // on org context.
  const params = useParams<{ org: string }>();
  const org = params?.org;

  return (
    <EmptyState
      icon={FileQuestion}
      title="Page not found"
      description="The page you're looking for doesn't exist or may have been moved."
      action={
        <Button asChild>
          <Link href={org ? `/${org}/dashboard` : "/"}>Back to dashboard</Link>
        </Button>
      }
    />
  );
}
