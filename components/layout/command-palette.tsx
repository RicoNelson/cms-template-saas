"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useOrg } from "@/components/shared/org-context";
import { useRole } from "@/components/shared/role-context";
import { can } from "@/lib/rbac";
import { NAV } from "./nav-config";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const org = useOrg();
  const { role } = useRole();
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(`/${org.slug}${href}`);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command>
        <CommandInput placeholder="Search pages..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {NAV.map((group) => {
            const items = group.items.filter((item) => !item.permission || can(role, item.permission));
            if (items.length === 0) return null;
            return (
              <CommandGroup key={group.group} heading={group.group}>
                {items.map((item) => (
                  <CommandItem key={item.href} onSelect={() => go(item.href)}>
                    <item.icon />
                    {item.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
