import { notFound } from "next/navigation";
import { getOrg } from "@/lib/data/orgs";
import { OrgProvider } from "@/components/shared/org-context";
import { RoleProvider } from "@/components/shared/role-context";

export default async function OrgLayout({ children, params }: { children: React.ReactNode; params: Promise<{ org: string }> }) {
  const { org: slug } = await params;
  const org = await getOrg(slug);
  if (!org) notFound();
  // ponytail: the nested-wrapper dark-variant trick from the brief doesn't hold up —
  // inline `style` always wins over a class-based override for the same custom
  // property on the same element (verified in-browser: --primary stayed org.accent
  // even with .dark on <html>). Falling back to the brief's documented alternative:
  // one accent, one style prop, both themes.
  return (
    <OrgProvider org={org}>
      <RoleProvider>
        <div style={{ "--primary": org.accent, "--sidebar-primary": org.accent, "--ring": org.accent } as React.CSSProperties} className="contents">
          {children}
        </div>
      </RoleProvider>
    </OrgProvider>
  );
}
