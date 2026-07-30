"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useOrg } from "@/components/shared/org-context";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

const MOCK_NOTIFICATIONS = [
  { id: "n1", title: "New deal moved to Negotiation", time: "2h ago" },
  { id: "n2", title: "Purchase order #4821 awaiting approval", time: "5h ago" },
  { id: "n3", title: "Low stock: Walnut Shelving Unit", time: "1d ago" },
];

function humanize(segment: string) {
  if (segment === "crm") return "CRM";
  return segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function Topbar() {
  const org = useOrg();
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean).slice(1); // drop the org slug

  const crumbs = segments.map((seg, i) => ({
    href: `/${org.slug}/${segments.slice(0, i + 1).join("/")}`,
    label: humanize(seg),
    isLast: i === segments.length - 1,
  }));

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-sm print:hidden lg:px-6">
      <SidebarTrigger aria-label="Toggle sidebar" />
      <Breadcrumb>
        <BreadcrumbList>
          {crumbs.length === 0 ? (
            <BreadcrumbItem>
              <BreadcrumbPage>{org.name}</BreadcrumbPage>
            </BreadcrumbItem>
          ) : (
            crumbs.flatMap((crumb) => {
              const nodes = [
                <BreadcrumbItem key={`item-${crumb.href}`}>
                  {crumb.isLast ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={crumb.href}>{crumb.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>,
              ];
              if (!crumb.isLast) nodes.push(<BreadcrumbSeparator key={`sep-${crumb.href}`} />);
              return nodes;
            })
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex-1" />
      <Button
        variant="outline"
        size="sm"
        className="hidden text-muted-foreground sm:flex"
        onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
      >
        <Search />
        Search
        <kbd className="ml-2 rounded border border-border bg-muted px-1 text-xs">⌘K</kbd>
      </Button>
      <ThemeToggle />
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell />
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Notifications</SheetTitle>
            <SheetDescription>Recent activity across your organization.</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4">
            {MOCK_NOTIFICATIONS.map((n) => (
              <div key={n.id} className="rounded-lg border border-border p-3 text-sm">
                <p>{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.time}</p>
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>
      <UserMenu compact className="md:hidden" />
    </header>
  );
}
