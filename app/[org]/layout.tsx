import { notFound } from "next/navigation";
import { getOrg } from "@/lib/data/orgs";
import { OrgProvider } from "@/components/shared/org-context";
import { RoleProvider } from "@/components/shared/role-context";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { CommandPalette } from "@/components/layout/command-palette";
import { Topbar } from "@/components/layout/topbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default async function OrgLayout({ children, params }: { children: React.ReactNode; params: Promise<{ org: string }> }) {
  const { org: slug } = await params;
  const org = await getOrg(slug);
  if (!org) notFound();
  // Inline style can't carry a light/dark fork on its own — an inline custom
  // property beats any class-based override of the SAME property. So the inline
  // style publishes both accents under neutral names and `.org-theme` /
  // `.dark .org-theme` in globals.css picks which one feeds --primary, --ring and
  // the chart ramp. The dark accent matters: reusing the light one drops the
  // series/counterpoint pair below the colour-vision floor for two of three orgs.
  return (
    <OrgProvider org={org}>
      <RoleProvider>
        <div
          style={{ "--org-accent": org.accent, "--org-accent-dark": org.accentDark } as React.CSSProperties}
          className="contents org-theme"
        >
          <TooltipProvider>
            <SidebarProvider>
              <AppSidebar />
              <SidebarInset>
                <Topbar />
                <main className="flex-1 p-6 lg:p-8">{children}</main>
              </SidebarInset>
              <CommandPalette />
            </SidebarProvider>
          </TooltipProvider>
        </div>
      </RoleProvider>
    </OrgProvider>
  );
}
