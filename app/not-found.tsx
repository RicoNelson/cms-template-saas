import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

// ponytail: root-level boundary. `[org]/layout.tsx` calls notFound() for an
// invalid org slug *from the layout itself*, so Next bubbles that to the
// nearest ANCESTOR not-found.tsx (root), not the sibling `[org]/not-found.tsx`
// (that one only catches notFound() thrown by pages nested inside `[org]`,
// e.g. a future "deal #123 not found"). Without this file, a bad org slug
// rendered Next's bare unstyled fallback instead of the app's design system.
export default function NotFound() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <EmptyState
        icon={FileQuestion}
        title="Page not found"
        description="The page you're looking for doesn't exist or may have been moved."
        action={
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
        }
        className="max-w-lg"
      />
    </div>
  );
}
