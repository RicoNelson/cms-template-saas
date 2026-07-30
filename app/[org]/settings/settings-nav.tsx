"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useOrg } from "@/components/shared/org-context";
import { cn } from "@/lib/utils";

const ITEMS = [
  { title: "General", segment: "general" },
  { title: "Members", segment: "members" },
  { title: "Roles", segment: "roles" },
  { title: "Billing", segment: "billing" },
  { title: "Appearance", segment: "appearance" },
];

export function SettingsNav() {
  const org = useOrg();
  const pathname = usePathname();

  return (
    <nav aria-label="Settings" className="flex shrink-0 gap-1 overflow-x-auto lg:w-44 lg:flex-col">
      {ITEMS.map((item) => {
        const href = `/${org.slug}/settings/${item.segment}`;
        const active = pathname.startsWith(href);
        return (
          <Link
            key={item.segment}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors",
              active ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
            )}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
