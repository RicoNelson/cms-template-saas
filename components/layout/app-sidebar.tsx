"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Can } from "@/components/shared/can";
import { useOrg } from "@/components/shared/org-context";
import { NAV } from "./nav-config";
import { OrgSwitcher } from "./org-switcher";
import { UserMenu } from "./user-menu";

export function AppSidebar() {
  const org = useOrg();
  const pathname = usePathname();

  return (
    <Sidebar className="print:hidden">
      <SidebarHeader>
        <OrgSwitcher />
      </SidebarHeader>
      <SidebarContent>
        {NAV.map((group) => (
          <SidebarGroup key={group.group}>
            <SidebarGroupLabel>{group.group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const href = `/${org.slug}${item.href}`;
                  const isActive = pathname === href || pathname.startsWith(`${href}/`);
                  const menuItem = (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                        <Link href={href}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                  return item.permission ? (
                    <Can key={item.href} permission={item.permission}>
                      {menuItem}
                    </Can>
                  ) : (
                    menuItem
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
    </Sidebar>
  );
}
