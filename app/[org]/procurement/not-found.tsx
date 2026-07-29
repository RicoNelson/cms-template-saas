"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

export default function ProcurementNotFound() {
  // ponytail: useParams (not useOrg) — mirrors app/[org]/warehouse/not-found.tsx, safe even
  // if this boundary ever renders outside OrgProvider.
  const params = useParams<{ org: string }>();
  const org = params?.org;
  return (
    <EmptyState
      icon={FileQuestion}
      title="Not found"
      description="This page doesn't exist or may have been moved."
      action={
        <Button asChild>
          <Link href={org ? `/${org}/procurement/suppliers` : "/"}>Back to suppliers</Link>
        </Button>
      }
    />
  );
}
