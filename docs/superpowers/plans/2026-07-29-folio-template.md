# Folio Editorial Admin Template — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build "Folio", a sellable Next.js 15 admin/SaaS UI template: ~40 mock-data screens across Dashboard, CMS, CRM, Warehouse, Procurement, Accounting + Settings, with owned shadcn-style components, editorial-minimal design, light/dark themes, org-scoped multi-tenancy scaffold, and RBAC-gated UI.

**Architecture:** Single Next.js App Router app. All components owned in `components/` (shadcn CLI-compatible). Modules are route groups under `app/[org]/`. A typed async mock-data layer in `lib/data/` (every function takes `orgId`) is the only "backend". RBAC is a pure function + `<Can>` gate. Spec: `docs/superpowers/specs/2026-07-29-folio-template-design.md`.

**Tech Stack:** Next.js 15 / React 19 / TypeScript strict · Tailwind v4 · shadcn/ui · TanStack Table v8 · Recharts (shadcn chart) · Lucide · RHF + Zod · next-themes · Tiptap · @dnd-kit · Vitest (rbac only).

## Global Constraints

- TypeScript `strict: true`; `npm run lint`, `npx tsc --noEmit`, `npm run build` must pass at the end of every task.
- All dependencies MIT/OFL/ISC (commercial resale safe). Package manager: npm.
- All colors are OKLCH CSS variables in `app/globals.css` — never hard-coded hex in components. Charts use `var(--chart-1..5)` only.
- Fonts: Fraunces = `--font-display` (headings, stat figures), Geist = `--font-sans`, Geist Mono = `--font-mono` (table numbers, IDs).
- Every screen must look correct in light AND dark theme.
- Every `lib/data/` function: `async`, first param `orgId: string`, returns fixtures after `await delay()`. Hand-authored deterministic fixtures, no faker.
- Every module list screen uses the shared `<DataTable>`; every module follows the anatomy: overview → list(s) → detail → RHF+Zod create/edit → `loading.tsx`/`error.tsx`/`not-found.tsx`.
- Mock orgs: `meridian`, `northwind`, `atelier` — all screens must render for all three slugs.
- Commit after every task (`feat:`/`docs:` conventional messages).
- **Forms (amended after Task 2):** the current shadcn CLI has no `form` component (`form` is an empty stub upstream); `components/ui/field.tsx` was installed instead. All RHF+Zod forms use `react-hook-form`'s `useForm` + `zodResolver` directly, rendering `Field`/`FieldLabel`/`FieldError` primitives from `components/ui/field.tsx` (wire `aria-invalid`/error text from `formState.errors` manually). Any plan text mentioning "shadcn form" means this pattern.

## Module Page Pattern (reference — used by Tasks 8–14)

Every list page composes the same way. Pattern shown once here with real code; module tasks supply their own types, columns, and fixtures. This is the canonical shape — copy it, swap the data:

```tsx
// app/[org]/crm/contacts/page.tsx  (canonical example)
import { getContacts } from "@/lib/data/crm";
import { PageHeader } from "@/components/shared/page-header";
import { ContactsTable } from "./contacts-table";

export default async function ContactsPage({ params }: { params: Promise<{ org: string }> }) {
  const { org } = await params;
  const contacts = await getContacts(org);
  return (
    <div className="space-y-6">
      <PageHeader title="Contacts" description="People across your pipeline." action={{ label: "Add contact", permission: "crm.edit" }} />
      <ContactsTable data={contacts} />
    </div>
  );
}
```

```tsx
// app/[org]/crm/contacts/contacts-table.tsx — client wrapper: columns + <DataTable> + create/edit <Sheet> with RHF+Zod form
"use client";
// defines ColumnDef<Contact>[], renders <DataTable columns={columns} data={data} searchKey="name" facets={[{ column: "status", options: [...] }]} exportName="contacts" />
```

Each module's `loading.tsx` is `<TableSkeleton />`, `error.tsx` and `not-found.tsx` use the shared components from Task 5. Detail pages: `PageHeader` + entity header card + tabs/sections + related `DataTable`s.

---

### Task 1: Scaffold, fonts, editorial theme tokens

**Files:**
- Create: Next.js app at repo root (create-next-app), `.gitignore`, `package.json` scripts
- Modify: `app/layout.tsx`, `app/globals.css`, `app/page.tsx`

**Interfaces:**
- Produces: CSS variables `--background --foreground --card --card-foreground --popover --popover-foreground --primary --primary-foreground --secondary --secondary-foreground --muted --muted-foreground --accent --accent-foreground --destructive --border --input --ring --chart-1..5 --sidebar*`; font vars `--font-display --font-sans --font-mono`; `<html suppressHydrationWarning>` + ThemeProvider.

- [ ] **Step 1: Scaffold (docs/ must survive create-next-app)**

```bash
mv docs "$TMPDIR/folio-docs-hold" && mv .superpowers "$TMPDIR/folio-sdd-hold" && npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes && mv "$TMPDIR/folio-docs-hold" docs && mv "$TMPDIR/folio-sdd-hold" .superpowers
```

Expected: app scaffolded, `docs/` restored. Then: `npm i next-themes` and add scripts to package.json: `"typecheck": "tsc --noEmit"`.

- [ ] **Step 2: shadcn init**

```bash
npx shadcn@latest init -y -b neutral
```

Expected: `components.json`, `lib/utils.ts`, token block added to `app/globals.css`.

- [ ] **Step 3: Replace tokens with editorial palette + fonts in `app/globals.css`**

Keep the Tailwind v4 `@import "tailwindcss"` and shadcn `@theme inline` block, but set the theme values to (complete replacement of `:root` and `.dark`):

```css
:root {
  --radius: 0.5rem;
  --background: oklch(0.985 0.004 85);      /* warm paper */
  --foreground: oklch(0.24 0.012 60);       /* ink */
  --card: oklch(0.998 0.002 85);
  --card-foreground: oklch(0.24 0.012 60);
  --popover: oklch(0.998 0.002 85);
  --popover-foreground: oklch(0.24 0.012 60);
  --primary: oklch(0.62 0.19 35);           /* persimmon */
  --primary-foreground: oklch(0.985 0.01 85);
  --secondary: oklch(0.955 0.006 85);
  --secondary-foreground: oklch(0.3 0.012 60);
  --muted: oklch(0.955 0.006 85);
  --muted-foreground: oklch(0.5 0.014 60);
  --accent: oklch(0.945 0.01 80);
  --accent-foreground: oklch(0.3 0.012 60);
  --destructive: oklch(0.55 0.2 27);
  --border: oklch(0.905 0.007 80);
  --input: oklch(0.905 0.007 80);
  --ring: oklch(0.62 0.19 35);
  --chart-1: oklch(0.62 0.19 35);
  --chart-2: oklch(0.55 0.12 250);
  --chart-3: oklch(0.65 0.12 150);
  --chart-4: oklch(0.75 0.14 85);
  --chart-5: oklch(0.55 0.12 310);
  --sidebar: oklch(0.97 0.005 85);
  --sidebar-foreground: oklch(0.3 0.012 60);
  --sidebar-primary: oklch(0.62 0.19 35);
  --sidebar-primary-foreground: oklch(0.985 0.01 85);
  --sidebar-accent: oklch(0.93 0.008 80);
  --sidebar-accent-foreground: oklch(0.24 0.012 60);
  --sidebar-border: oklch(0.9 0.007 80);
  --sidebar-ring: oklch(0.62 0.19 35);
}
.dark {
  --background: oklch(0.185 0.008 60);      /* warm ink, not black */
  --foreground: oklch(0.93 0.006 85);
  --card: oklch(0.22 0.009 60);
  --card-foreground: oklch(0.93 0.006 85);
  --popover: oklch(0.22 0.009 60);
  --popover-foreground: oklch(0.93 0.006 85);
  --primary: oklch(0.68 0.17 35);
  --primary-foreground: oklch(0.16 0.01 60);
  --secondary: oklch(0.26 0.01 60);
  --secondary-foreground: oklch(0.93 0.006 85);
  --muted: oklch(0.26 0.01 60);
  --muted-foreground: oklch(0.66 0.012 70);
  --accent: oklch(0.28 0.012 60);
  --accent-foreground: oklch(0.93 0.006 85);
  --destructive: oklch(0.62 0.19 27);
  --border: oklch(0.3 0.01 60);
  --input: oklch(0.3 0.01 60);
  --ring: oklch(0.68 0.17 35);
  --chart-1: oklch(0.68 0.17 35);
  --chart-2: oklch(0.62 0.12 250);
  --chart-3: oklch(0.7 0.12 150);
  --chart-4: oklch(0.8 0.13 85);
  --chart-5: oklch(0.62 0.12 310);
  --sidebar: oklch(0.165 0.008 60);
  --sidebar-foreground: oklch(0.88 0.006 85);
  --sidebar-primary: oklch(0.68 0.17 35);
  --sidebar-primary-foreground: oklch(0.16 0.01 60);
  --sidebar-accent: oklch(0.24 0.01 60);
  --sidebar-accent-foreground: oklch(0.93 0.006 85);
  --sidebar-border: oklch(0.26 0.01 60);
  --sidebar-ring: oklch(0.68 0.17 35);
}
```

Also add to the `@theme inline` block: `--font-display: var(--font-fraunces);` and after the base layer:

```css
@layer base {
  h1, h2, .font-display { font-family: var(--font-display); }
}
```

- [ ] **Step 4: Fonts + ThemeProvider in `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "Folio", template: "%s · Folio" },
  description: "Editorial admin template for modern SaaS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fraunces.variable} ${geist.variable} ${geistMono.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

(Match variable names to whatever `@theme inline` maps `--font-sans`/`--font-mono` to — create-next-app already wires Geist; keep its names and add Fraunces.)

Replace `app/page.tsx` with a minimal redirect: `import { redirect } from "next/navigation"; export default function Home() { redirect("/meridian/dashboard"); }`.

- [ ] **Step 5: Verify + commit**

Run: `npm run lint && npx tsc --noEmit && npm run build`
Expected: all pass (build shows `/` route; `/meridian/dashboard` 404s until Task 4 — that's fine, redirect target need not exist to build).

```bash
git add -A && git commit -m "feat: scaffold Next.js app with editorial theme tokens and fonts"
```

---

### Task 2: shadcn primitives + shared deps

**Files:**
- Create: `components/ui/*` (via CLI), `hooks/*` (CLI side-effects)

**Interfaces:**
- Produces: all shadcn primitives under `@/components/ui/*` — button, badge, card, input, label, textarea, select, checkbox, switch, radio-group, dialog, alert-dialog, sheet, dropdown-menu, popover, tooltip, tabs, table, skeleton, separator, breadcrumb, avatar, calendar, command, form, sonner, scroll-area, collapsible, progress, pagination, toggle-group, hover-card, sidebar, chart.

- [ ] **Step 1: Add components + deps**

```bash
npx shadcn@latest add -y button badge card input label textarea select checkbox switch radio-group dialog alert-dialog sheet dropdown-menu popover tooltip tabs table skeleton separator breadcrumb avatar calendar command form sonner scroll-area collapsible progress pagination toggle-group hover-card sidebar chart
npm i @tanstack/react-table @tiptap/react @tiptap/starter-kit @dnd-kit/core date-fns
```

(`recharts`, `react-hook-form`, `zod`, `@hookform/resolvers`, `lucide-react` arrive with `chart`/`form`/shadcn.)

- [ ] **Step 2: Mount `<Toaster />` from `components/ui/sonner` in `app/layout.tsx`** (inside ThemeProvider, after children).

- [ ] **Step 3: Verify + commit**

Run: `npm run lint && npx tsc --noEmit && npm run build` — Expected: pass.

```bash
git add -A && git commit -m "feat: add shadcn ui primitives and core dependencies"
```

---

### Task 3: RBAC library (TDD) + mock data core

**Files:**
- Create: `lib/rbac.ts`, `lib/rbac.test.ts`, `lib/data/core.ts`, `lib/data/orgs.ts`, `components/shared/can.tsx`, `components/shared/role-context.tsx`, `vitest.config.ts`

**Interfaces:**
- Produces: `Role`, `Permission`, `ROLES`, `PERMISSIONS`, `can(role, permission): boolean`, `rolePermissions(role): Permission[]`; `<Can permission mode?="hide"|"disable">`; `useRole(): { role: Role; setRole(r: Role): void }` + `<RoleProvider>`; `delay(ms?)`, `Org` type, `orgs`, `getOrg(slug)`, `currentUser`.

- [ ] **Step 1: Write the failing test — `lib/rbac.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { PERMISSIONS, ROLES, can, rolePermissions } from "./rbac";

describe("can", () => {
  it("owner and admin can do everything", () => {
    for (const p of PERMISSIONS) {
      expect(can("owner", p)).toBe(true);
      expect(can("admin", p)).toBe(true);
    }
  });
  it("viewer can only view", () => {
    for (const p of PERMISSIONS) expect(can("viewer", p)).toBe(p.endsWith(".view"));
  });
  it("member can edit content and crm but not approve or manage", () => {
    expect(can("member", "content.edit")).toBe(true);
    expect(can("member", "crm.edit")).toBe(true);
    expect(can("member", "procurement.approve")).toBe(false);
    expect(can("member", "members.manage")).toBe(false);
  });
  it("manager can approve procurement and accounting but not manage roles", () => {
    expect(can("manager", "procurement.approve")).toBe(true);
    expect(can("manager", "accounting.approve")).toBe(true);
    expect(can("manager", "roles.manage")).toBe(false);
  });
  it("every role's permission list is consistent with can()", () => {
    for (const r of ROLES) for (const p of PERMISSIONS) expect(rolePermissions(r).includes(p)).toBe(can(r, p));
  });
});
```

- [ ] **Step 2: Install vitest, run test, verify it fails**

```bash
npm i -D vitest
```

Add `"test": "vitest run"` to package.json scripts and create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["lib/**/*.test.ts"] } });
```

Run: `npm test` — Expected: FAIL (cannot resolve `./rbac`).

- [ ] **Step 3: Implement `lib/rbac.ts`**

```ts
export const ROLES = ["owner", "admin", "manager", "member", "viewer"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "content.view", "content.edit", "content.publish",
  "crm.view", "crm.edit",
  "warehouse.view", "warehouse.edit",
  "procurement.view", "procurement.edit", "procurement.approve",
  "accounting.view", "accounting.edit", "accounting.approve",
  "settings.view", "settings.edit", "members.manage", "roles.manage",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const VIEWS = PERMISSIONS.filter((p) => p.endsWith(".view"));

const GRANTS: Record<Role, "all" | Permission[]> = {
  owner: "all",
  admin: "all",
  manager: [...VIEWS, "content.edit", "content.publish", "crm.edit", "warehouse.edit", "procurement.edit", "procurement.approve", "accounting.edit", "accounting.approve"],
  member: [...VIEWS, "content.edit", "crm.edit", "warehouse.edit", "procurement.edit"],
  viewer: [...VIEWS],
};

export function can(role: Role, permission: Permission): boolean {
  const grant = GRANTS[role];
  return grant === "all" || grant.includes(permission);
}

export function rolePermissions(role: Role): Permission[] {
  const grant = GRANTS[role];
  return grant === "all" ? [...PERMISSIONS] : grant;
}
```

- [ ] **Step 4: Run `npm test`** — Expected: PASS (5 tests).

- [ ] **Step 5: Data core + orgs**

`lib/data/core.ts`:

```ts
// ponytail: fixed tiny delay fakes network; swap lib/data fn bodies for real fetches in production.
export const delay = (ms = 120) => new Promise<void>((r) => setTimeout(r, ms));

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
```

`lib/data/orgs.ts`:

```ts
import { delay } from "./core";
import type { Role } from "@/lib/rbac";

export type Org = { slug: string; name: string; accent: string; accentDark: string; plan: "Starter" | "Growth" | "Scale"; initials: string };

export const orgs: Org[] = [
  { slug: "meridian", name: "Meridian Trading Co.", accent: "oklch(0.62 0.19 35)", accentDark: "oklch(0.68 0.17 35)", plan: "Scale", initials: "MT" },
  { slug: "northwind", name: "Northwind Supply", accent: "oklch(0.55 0.15 250)", accentDark: "oklch(0.62 0.14 250)", plan: "Growth", initials: "NS" },
  { slug: "atelier", name: "Atelier Verde", accent: "oklch(0.55 0.14 150)", accentDark: "oklch(0.66 0.13 150)", plan: "Starter", initials: "AV" },
];

export async function getOrg(slug: string): Promise<Org | undefined> {
  await delay(20);
  return orgs.find((o) => o.slug === slug);
}

export type Member = { id: string; name: string; email: string; role: Role; avatar?: string; joined: string; status: "active" | "invited" };
export const currentUser = { id: "u1", name: "Rio Castellan", email: "rio@example.com" } as const;

const members: Record<string, Member[]> = {
  meridian: [
    { id: "u1", name: "Rio Castellan", email: "rio@example.com", role: "owner", joined: "2024-03-12", status: "active" },
    { id: "u2", name: "Imani Weber", email: "imani@meridian.co", role: "admin", joined: "2024-04-02", status: "active" },
    { id: "u3", name: "Tomas Lindqvist", email: "tomas@meridian.co", role: "manager", joined: "2024-06-18", status: "active" },
    { id: "u4", name: "Priya Raman", email: "priya@meridian.co", role: "member", joined: "2025-01-09", status: "active" },
    { id: "u5", name: "Jules Ferreira", email: "jules@meridian.co", role: "viewer", joined: "2025-05-21", status: "invited" },
  ],
  northwind: [
    { id: "u1", name: "Rio Castellan", email: "rio@example.com", role: "owner", joined: "2024-08-01", status: "active" },
    { id: "u6", name: "Hana Sato", email: "hana@northwind.io", role: "manager", joined: "2024-09-15", status: "active" },
    { id: "u7", name: "Owen Gallagher", email: "owen@northwind.io", role: "member", joined: "2025-02-27", status: "active" },
  ],
  atelier: [
    { id: "u1", name: "Rio Castellan", email: "rio@example.com", role: "owner", joined: "2025-03-05", status: "active" },
    { id: "u8", name: "Lucia Moreau", email: "lucia@atelier.studio", role: "admin", joined: "2025-03-06", status: "active" },
  ],
};

export async function getMembers(orgId: string): Promise<Member[]> {
  await delay();
  return members[orgId] ?? [];
}
```

- [ ] **Step 6: Role context + `<Can>`**

`components/shared/role-context.tsx`:

```tsx
"use client";
import { createContext, useContext, useState } from "react";
import type { Role } from "@/lib/rbac";

const RoleContext = createContext<{ role: Role; setRole: (r: Role) => void } | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>("owner");
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}
```

`components/shared/can.tsx`:

```tsx
"use client";
import { can, type Permission } from "@/lib/rbac";
import { useRole } from "./role-context";
import { cloneElement, isValidElement } from "react";

export function Can({ permission, mode = "hide", children }: { permission: Permission; mode?: "hide" | "disable"; children: React.ReactNode }) {
  const { role } = useRole();
  if (can(role, permission)) return <>{children}</>;
  if (mode === "disable" && isValidElement<{ disabled?: boolean }>(children)) return cloneElement(children, { disabled: true });
  return null;
}
```

- [ ] **Step 7: Verify + commit**

Run: `npm test && npm run lint && npx tsc --noEmit` — Expected: pass.

```bash
git add -A && git commit -m "feat: add RBAC library with tests, role context, and mock data core"
```

---

### Task 4: Tenancy — middleware stub, [org] layout, org context

**Files:**
- Create: `middleware.ts`, `app/[org]/layout.tsx`, `components/shared/org-context.tsx`, `app/[org]/dashboard/page.tsx` (placeholder for now)

**Interfaces:**
- Consumes: `getOrg`, `orgs` (Task 3), `RoleProvider` (Task 3)
- Produces: `useOrg(): Org` + `<OrgProvider org={...}>`; org layout that 404s unknown slugs, sets `--primary`/`--sidebar-primary`/`--ring` from org accent, wraps children in `OrgProvider` + `RoleProvider`.

- [ ] **Step 1: `middleware.ts`**

```ts
import { NextRequest, NextResponse } from "next/server";

// Hosts that use path-based tenancy (/[org]/...). Any other host is treated
// as a tenant subdomain: acme.localhost:3000 -> rewrites to /acme/...
// PRODUCTION: replace APP_HOSTS with your domains and resolve the subdomain
// against your tenant store (DB/API) instead of trusting it verbatim.
const APP_HOSTS = new Set(["localhost:3000", "127.0.0.1:3000"]);

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  if (APP_HOSTS.has(host)) return NextResponse.next();
  const subdomain = host.split(".")[0];
  if (!subdomain || subdomain === "www") return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/${subdomain}${url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"] };
```

- [ ] **Step 2: Org context — `components/shared/org-context.tsx`**

```tsx
"use client";
import { createContext, useContext } from "react";
import type { Org } from "@/lib/data/orgs";

const OrgContext = createContext<Org | null>(null);

export function OrgProvider({ org, children }: { org: Org; children: React.ReactNode }) {
  return <OrgContext.Provider value={org}>{children}</OrgContext.Provider>;
}

export function useOrg(): Org {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error("useOrg must be used within OrgProvider");
  return ctx;
}
```

- [ ] **Step 3: `app/[org]/layout.tsx`**

```tsx
import { notFound } from "next/navigation";
import { getOrg } from "@/lib/data/orgs";
import { OrgProvider } from "@/components/shared/org-context";
import { RoleProvider } from "@/components/shared/role-context";

export default async function OrgLayout({ children, params }: { children: React.ReactNode; params: Promise<{ org: string }> }) {
  const { org: slug } = await params;
  const org = await getOrg(slug);
  if (!org) notFound();
  return (
    <OrgProvider org={org}>
      <RoleProvider>
        <div style={{ "--primary": org.accent, "--sidebar-primary": org.accent, "--ring": org.accent } as React.CSSProperties} className="contents [.dark_&]:[--primary:var(--org-accent-dark)]">
          <div style={{ "--org-accent-dark": org.accentDark } as React.CSSProperties} className="contents">{children}</div>
        </div>
      </RoleProvider>
    </OrgProvider>
  );
}
```

(If the nested dark-variant trick fights Tailwind, simplify: set only `--primary`/`--ring` from `org.accent` and accept the same accent in both themes — one `style` prop, no wrapper nesting.)

- [ ] **Step 4: Placeholder dashboard — `app/[org]/dashboard/page.tsx`**

```tsx
export default function DashboardPage() {
  return <h1 className="text-3xl">Dashboard</h1>;
}
```

- [ ] **Step 5: Verify + commit**

Run: `npm run build && npm run dev &` then `curl -s http://localhost:3000/meridian/dashboard | grep -o Dashboard | head -1` → `Dashboard`; `curl -s http://localhost:3000/nope/dashboard -o /dev/null -w "%{http_code}"` → `404`; `curl -s -H "Host: meridian.localhost:3000" http://localhost:3000/dashboard | grep -o Dashboard | head -1` → `Dashboard`. Kill dev server.

```bash
git add -A && git commit -m "feat: add tenancy scaffold - subdomain middleware, org layout and context"
```

---

### Task 5: App shell — sidebar, topbar, org switcher, role switcher, ⌘K, shared components

**Files:**
- Create: `components/layout/app-sidebar.tsx`, `components/layout/topbar.tsx`, `components/layout/org-switcher.tsx`, `components/layout/user-menu.tsx`, `components/layout/command-palette.tsx`, `components/layout/theme-toggle.tsx`, `components/layout/nav-config.ts`, `components/shared/page-header.tsx`, `components/shared/stat-card.tsx`, `components/shared/empty-state.tsx`, `components/shared/status-badge.tsx`, `components/shared/timeline.tsx`, `components/shared/table-skeleton.tsx`, `app/[org]/error.tsx`, `app/[org]/not-found.tsx`
- Modify: `app/[org]/layout.tsx` (mount shell)

**Interfaces:**
- Consumes: shadcn `sidebar`, `useOrg`, `useRole`, `Can`, `orgs`, `ROLES`
- Produces: `NAV: { group: string; items: { title: string; href: string; icon: LucideIcon; permission?: Permission }[] }[]`; `<PageHeader title description? action?={{ label, permission?, onClick? }}>`; `<StatCard label value delta?={{ value: string; up: boolean }} icon?>`; `<EmptyState icon title description action?>`; `<StatusBadge status intent="ok"|"warn"|"bad"|"neutral"|"info">`; `<Timeline items={{ id, title, description?, timestamp, icon? }[]}>`; `<TableSkeleton rows?>`.

- [ ] **Step 1: `components/layout/nav-config.ts`** — the single source for sidebar + command palette:

```ts
import { LayoutDashboard, FileText, Image, Tags, Users, Building2, Kanban, Package, MapPin, ArrowLeftRight, Truck, ShoppingCart, Receipt, Wallet, BarChart3, ListTree, Settings, UserPlus, ShieldCheck, CreditCard, Palette, type LucideIcon } from "lucide-react";
import type { Permission } from "@/lib/rbac";

export type NavItem = { title: string; href: string; icon: LucideIcon; permission?: Permission };
export const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ title: "Dashboard", href: "/dashboard", icon: LayoutDashboard }] },
  { group: "Content", items: [
    { title: "Posts", href: "/content/posts", icon: FileText, permission: "content.view" },
    { title: "Pages", href: "/content/pages", icon: FileText, permission: "content.view" },
    { title: "Media", href: "/content/media", icon: Image, permission: "content.view" },
    { title: "Taxonomy", href: "/content/taxonomy", icon: Tags, permission: "content.view" },
  ]},
  { group: "CRM", items: [
    { title: "Contacts", href: "/crm/contacts", icon: Users, permission: "crm.view" },
    { title: "Companies", href: "/crm/companies", icon: Building2, permission: "crm.view" },
    { title: "Deals", href: "/crm/deals", icon: Kanban, permission: "crm.view" },
  ]},
  { group: "Warehouse", items: [
    { title: "Inventory", href: "/warehouse/inventory", icon: Package, permission: "warehouse.view" },
    { title: "Locations", href: "/warehouse/locations", icon: MapPin, permission: "warehouse.view" },
    { title: "Movements", href: "/warehouse/movements", icon: ArrowLeftRight, permission: "warehouse.view" },
  ]},
  { group: "Procurement", items: [
    { title: "Suppliers", href: "/procurement/suppliers", icon: Truck, permission: "procurement.view" },
    { title: "Purchase Orders", href: "/procurement/orders", icon: ShoppingCart, permission: "procurement.view" },
  ]},
  { group: "Accounting", items: [
    { title: "Invoices", href: "/accounting/invoices", icon: Receipt, permission: "accounting.view" },
    { title: "Expenses", href: "/accounting/expenses", icon: Wallet, permission: "accounting.view" },
    { title: "Reports", href: "/accounting/reports", icon: BarChart3, permission: "accounting.view" },
    { title: "Chart of Accounts", href: "/accounting/accounts", icon: ListTree, permission: "accounting.view" },
  ]},
  { group: "Settings", items: [
    { title: "General", href: "/settings/general", icon: Settings, permission: "settings.view" },
    { title: "Members", href: "/settings/members", icon: UserPlus, permission: "settings.view" },
    { title: "Roles", href: "/settings/roles", icon: ShieldCheck, permission: "settings.view" },
    { title: "Billing", href: "/settings/billing", icon: CreditCard, permission: "settings.view" },
    { title: "Appearance", href: "/settings/appearance", icon: Palette, permission: "settings.view" },
  ]},
];
```

- [ ] **Step 2: Sidebar (`app-sidebar.tsx`)** — client component using shadcn `Sidebar` primitives: `SidebarHeader` holds `<OrgSwitcher>`; map `NAV` groups → `SidebarGroup`/`SidebarMenuButton` with `Link href={`/${org.slug}${item.href}`}`, active state via `usePathname()`, each item wrapped in `<Can permission={item.permission}>` when permission set (items without permission always render). `SidebarFooter` holds `<UserMenu>`. Add `className="print:hidden"` on the Sidebar root.

`org-switcher.tsx`: `DropdownMenu` listing `orgs`; each item shows initials avatar + name + plan badge; selecting routes to the same sub-path under the new slug: `router.push(pathname.replace(/^\/[^/]+/, `/${o.slug}`))`.

`user-menu.tsx`: avatar + name dropdown; contains theme toggle item, **"View as role"** submenu (`DropdownMenuRadioGroup` over `ROLES` bound to `useRole()`), and a disabled "Log out" item labelled "Log out (demo)".

`topbar.tsx`: sticky header, `print:hidden`, contains `SidebarTrigger`, `Breadcrumb` auto-built from pathname segments, spacer, ⌘K button, `ThemeToggle`, notifications `Sheet` (static mock notifications list), `UserMenu` on mobile.

`theme-toggle.tsx`: standard next-themes Sun/Moon `Button variant="ghost" size="icon"`.

`command-palette.tsx`: shadcn `CommandDialog` opened by ⌘K/Ctrl-K keydown listener; groups mirror `NAV`; selecting navigates to `/${org.slug}${href}`.

- [ ] **Step 3: Shared components** — complete code for the two least obvious; rest are simple compositions:

`components/shared/stat-card.tsx`:

```tsx
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";

export function StatCard({ label, value, delta, icon: Icon }: { label: string; value: string; delta?: { value: string; up: boolean }; icon?: LucideIcon }) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-6">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="font-display text-3xl tracking-tight">{value}</p>
          {delta && (
            <p className={cn("flex items-center gap-1 text-xs font-medium", delta.up ? "text-chart-3" : "text-destructive")}>
              {delta.up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
              {delta.value}
            </p>
          )}
        </div>
        {Icon && <Icon className="size-5 text-muted-foreground" />}
      </CardContent>
    </Card>
  );
}
```

`components/shared/status-badge.tsx`:

```tsx
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const INTENTS = {
  ok: "bg-chart-3/15 text-chart-3 border-transparent",
  warn: "bg-chart-4/20 text-chart-4 border-transparent",
  bad: "bg-destructive/15 text-destructive border-transparent",
  info: "bg-chart-2/15 text-chart-2 border-transparent",
  neutral: "bg-muted text-muted-foreground border-transparent",
} as const;

export function StatusBadge({ status, intent = "neutral" }: { status: string; intent?: keyof typeof INTENTS }) {
  return <Badge variant="outline" className={cn("capitalize", INTENTS[intent])}>{status}</Badge>;
}
```

`page-header.tsx`: flex row — left: `<h1 className="font-display text-3xl tracking-tight">` + muted description; right: optional action `Button` wrapped in `<Can>` when `permission` given. `empty-state.tsx`: centered dashed-border card with icon circle, title, description, optional action. `timeline.tsx`: `<ol>` with left border, dot markers, title/description/`<time>` per item. `table-skeleton.tsx`: header bar + N `Skeleton` rows.

`app/[org]/error.tsx` (client): EmptyState with retry button calling `reset()`. `app/[org]/not-found.tsx`: EmptyState "Page not found" + link to dashboard.

- [ ] **Step 4: Mount shell in `app/[org]/layout.tsx`** — wrap children:

```tsx
<SidebarProvider>
  <AppSidebar />
  <SidebarInset>
    <Topbar />
    <main className="flex-1 p-6 lg:p-8">{children}</main>
  </SidebarInset>
  <CommandPalette />
</SidebarProvider>
```

- [ ] **Step 5: Verify + commit**

Run: `npm run lint && npx tsc --noEmit && npm run build`, then dev server: `/meridian/dashboard` shows sidebar with all groups, org switcher swaps org (accent color changes), "View as role: viewer" hides Settings edit affordances and (once modules exist) edit buttons, ⌘K opens palette, theme toggle works.

```bash
git add -A && git commit -m "feat: add app shell - sidebar, topbar, org and role switchers, command palette, shared components"
```

---

### Task 6: DataTable component

**Files:**
- Create: `components/data-table/data-table.tsx`, `components/data-table/data-table-toolbar.tsx`, `components/data-table/data-table-pagination.tsx`, `components/data-table/data-table-column-header.tsx`, `components/data-table/export-csv.ts`

**Interfaces:**
- Consumes: `@tanstack/react-table`, shadcn table/input/dropdown-menu/select/button/checkbox
- Produces:
  - `DataTable<TData>({ columns: ColumnDef<TData, any>[]; data: TData[]; searchKey?: string; searchPlaceholder?: string; facets?: { column: string; title: string; options: { label: string; value: string }[] }[]; exportName?: string; onRowClick?: (row: TData) => void; toolbarSlot?: React.ReactNode })`
  - `DataTableColumnHeader({ column, title })` — sort toggle header
  - `exportCsv(rows: Record<string, unknown>[], filename: string)`
  - `selectColumn<TData>(): ColumnDef<TData>` — checkbox column helper

- [ ] **Step 1: `export-csv.ts`**

```ts
export function exportCsv(rows: Record<string, unknown>[], filename: string) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `${filename}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}
```

- [ ] **Step 2: `data-table.tsx`** — client component holding TanStack state:

```tsx
"use client";
import { useState } from "react";
import { type ColumnDef, type ColumnFiltersState, type SortingState, type VisibilityState, flexRender, getCoreRowModel, getFacetedRowModel, getFacetedUniqueValues, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataTableToolbar, type Facet } from "./data-table-toolbar";
import { DataTablePagination } from "./data-table-pagination";

export function DataTable<TData>({ columns, data, searchKey, searchPlaceholder, facets, exportName, onRowClick, toolbarSlot }: {
  columns: ColumnDef<TData, any>[]; data: TData[]; searchKey?: string; searchPlaceholder?: string;
  facets?: Facet[]; exportName?: string; onRowClick?: (row: TData) => void; toolbarSlot?: React.ReactNode;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const table = useReactTable({
    data, columns,
    state: { sorting, columnFilters, columnVisibility, rowSelection },
    onSortingChange: setSorting, onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility, onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(), getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(), getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(), getFacetedUniqueValues: getFacetedUniqueValues(),
  });
  return (
    <div className="space-y-4">
      <DataTableToolbar table={table} searchKey={searchKey} searchPlaceholder={searchPlaceholder} facets={facets} exportName={exportName} toolbarSlot={toolbarSlot} />
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>{h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"} onClick={onRowClick ? () => onRowClick(row.original) : undefined} className={onRowClick ? "cursor-pointer" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">No results.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
```

- [ ] **Step 3: Toolbar, pagination, column header, select column**

`data-table-toolbar.tsx`: search `Input` bound to `table.getColumn(searchKey)?.setFilterValue`; per-facet `DropdownMenu` with `DropdownMenuCheckboxItem` per option (multi-select, filters via `column.setFilterValue(selectedValues.length ? selectedValues : undefined)` — columns using facets set `filterFn: (row, id, value) => value.includes(row.getValue(id))`); "Reset" ghost button when filters active; right side: selected-count label when `rowSelection` non-empty, Export button (`exportCsv(table.getFilteredRowModel().rows.map(r => r.original as Record<string, unknown>), exportName)`), column-visibility `DropdownMenu` ("View"). Export type `Facet` = toolbar's facet prop item type.

`data-table-pagination.tsx`: rows-per-page `Select` (10/20/50), "Page x of y", first/prev/next/last icon buttons — standard shadcn pattern.

`data-table-column-header.tsx`: button header toggling `column.toggleSorting()`, arrow icon reflects sort dir.

`selectColumn` helper (in `data-table.tsx`): checkbox header (`table.getIsAllPageRowsSelected`) + row checkbox, `enableSorting: false, enableHiding: false`, cell `onClick={(e) => e.stopPropagation()}`.

- [ ] **Step 4: Verify + commit**

Run: `npm run lint && npx tsc --noEmit && npm run build` — Expected: pass (component not yet used; verified live in Task 8).

```bash
git add -A && git commit -m "feat: add DataTable with sorting, filtering, facets, selection, pagination, csv export"
```

---

### Task 7: Chart wrappers

**Files:**
- Create: `components/charts/area-chart.tsx`, `components/charts/bar-chart.tsx`, `components/charts/donut-chart.tsx`

**Interfaces:**
- Consumes: shadcn `ChartContainer`/`ChartTooltip`/`ChartTooltipContent`/`ChartConfig`, recharts
- Produces: `<AreaChartCard title description? data={Record<string, unknown>[]} xKey series={{ key: string; label: string }[]} valueFormatter?>`; `<BarChartCard>` same props (+ `stacked?: boolean`); `<DonutChartCard title data={{ name, value }[]} valueFormatter?>`. Series N maps to `var(--chart-N+1)`.

- [ ] **Step 1: Implement all three** — each is a `Card` wrapping `ChartContainer`. Canonical example (`area-chart.tsx`); bar/donut follow the same Card/ChartContainer/config construction with `BarChart`/`PieChart` internals:

```tsx
"use client";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export function AreaChartCard({ title, description, data, xKey, series, className }: {
  title: string; description?: string; data: Record<string, unknown>[]; xKey: string;
  series: { key: string; label: string }[]; className?: string;
}) {
  const config = Object.fromEntries(series.map((s, i) => [s.key, { label: s.label, color: `var(--chart-${i + 1})` }])) satisfies ChartConfig;
  return (
    <Card className={className}>
      <CardHeader><CardTitle className="font-display text-xl">{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-64 w-full">
          <AreaChart data={data} margin={{ left: 0, right: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey={xKey} tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip content={<ChartTooltipContent />} />
            {series.map((s, i) => (
              <Area key={s.key} dataKey={s.key} type="natural" fill={`var(--chart-${i + 1})`} fillOpacity={0.12} stroke={`var(--chart-${i + 1})`} strokeWidth={2} />
            ))}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
```

`donut-chart.tsx`: `PieChart` + `Pie` with `innerRadius={60}`, cells colored `var(--chart-N)`, centered total via `Label`, legend list below.

- [ ] **Step 2: Verify + commit** — `npm run lint && npx tsc --noEmit && npm run build` pass.

```bash
git add -A && git commit -m "feat: add themed chart wrapper components"
```

---

### Task 8: Dashboard module (first real module — proves the pattern)

**Files:**
- Create: `lib/data/dashboard.ts`, `app/[org]/dashboard/page.tsx` (replace), `app/[org]/dashboard/loading.tsx`, `app/[org]/dashboard/activity-feed.tsx`

**Interfaces:**
- Consumes: StatCard, AreaChartCard, DonutChartCard, Timeline, data core
- Produces: `getDashboard(orgId): Promise<{ stats: { label: string; value: string; delta: { value: string; up: boolean } }[]; revenue: { month: string; revenue: number; expenses: number }[]; revenueBySegment: { name: string; value: number }[]; activity: { id: string; title: string; description: string; timestamp: string }[] }>`

- [ ] **Step 1: `lib/data/dashboard.ts`** — per-org records keyed by slug (differing numbers per org so switching orgs visibly changes data). Meridian sample; author equivalents for northwind/atelier with distinct values:

```ts
const dashboards: Record<string, Dashboard> = {
  meridian: {
    stats: [
      { label: "Revenue (MTD)", value: "$128,430", delta: { value: "12.4% vs last month", up: true } },
      { label: "Open deals", value: "23", delta: { value: "4 added this week", up: true } },
      { label: "Pending POs", value: "7", delta: { value: "2 awaiting approval", up: false } },
      { label: "Low stock SKUs", value: "12", delta: { value: "3 critical", up: false } },
    ],
    revenue: [
      { month: "Feb", revenue: 84200, expenses: 61300 }, { month: "Mar", revenue: 91800, expenses: 64100 },
      { month: "Apr", revenue: 99500, expenses: 70250 }, { month: "May", revenue: 107300, expenses: 68900 },
      { month: "Jun", revenue: 118900, expenses: 74600 }, { month: "Jul", revenue: 128430, expenses: 79200 },
    ],
    revenueBySegment: [
      { name: "Wholesale", value: 54 }, { name: "Direct", value: 28 }, { name: "Marketplace", value: 12 }, { name: "Services", value: 6 },
    ],
    activity: [
      { id: "a1", title: "PO-2041 approved", description: "Tomas Lindqvist approved Nordic Textiles order", timestamp: "2026-07-28T14:32:00Z" },
      { id: "a2", title: "Invoice INV-1187 paid", description: "$8,420 from Harbor & Lane", timestamp: "2026-07-28T09:10:00Z" },
      { id: "a3", title: "Deal moved to Negotiation", description: "Beacon Retail annual contract", timestamp: "2026-07-27T16:45:00Z" },
      { id: "a4", title: "Stock alert", description: "SKU MT-1102 below reorder point", timestamp: "2026-07-27T08:05:00Z" },
      { id: "a5", title: "Post published", description: "Summer logistics update", timestamp: "2026-07-26T11:20:00Z" },
    ],
  },
  // northwind: {...}, atelier: {...} — same shape, distinct values
};
export async function getDashboard(orgId: string): Promise<Dashboard> { await delay(); return dashboards[orgId] ?? dashboards.meridian; }
```

- [ ] **Step 2: `page.tsx`** — `PageHeader title="Dashboard" description="How {org} is doing right now."`, grid: 4 StatCards (`sm:grid-cols-2 xl:grid-cols-4`), then `lg:grid-cols-3` row with `AreaChartCard title="Revenue vs expenses" series=[{revenue},{expenses}] className="lg:col-span-2"` + `DonutChartCard title="Revenue by segment"`, then Card "Recent activity" with `Timeline`. `loading.tsx`: skeleton grid mirroring layout.

- [ ] **Step 3: Verify + commit** — build passes; dev server shows dashboard with charts in both themes, all three orgs show different numbers.

```bash
git add -A && git commit -m "feat: add dashboard module with stats, charts, activity feed"
```

---

### Task 9: CMS module

**Files:**
- Create: `lib/data/content.ts`, `components/shared/rich-text-editor.tsx`, and under `app/[org]/content/`: `posts/page.tsx`, `posts/posts-table.tsx`, `posts/[id]/page.tsx` (editor), `posts/[id]/post-editor.tsx`, `pages/page.tsx`, `pages/pages-table.tsx`, `media/page.tsx`, `media/media-grid.tsx`, `taxonomy/page.tsx`, `taxonomy/taxonomy-manager.tsx`, plus `loading.tsx`/`error.tsx`/`not-found.tsx` at `content/` level

**Interfaces:**
- Consumes: DataTable, PageHeader, StatusBadge, EmptyState, Can, Tiptap
- Produces (in `lib/data/content.ts`):
  - `Post = { id: string; title: string; slug: string; excerpt: string; body: string; status: "draft" | "review" | "published"; author: string; category: string; tags: string[]; updatedAt: string }`
  - `CmsPage = { id: string; title: string; path: string; status: "draft" | "published"; updatedAt: string }`
  - `MediaItem = { id: string; name: string; kind: "image" | "video" | "doc"; size: string; uploadedAt: string; tone: string /* oklch bg for placeholder tile */ }`
  - `Term = { id: string; name: string; slug: string; kind: "category" | "tag"; count: number }`
  - `getPosts(orgId)`, `getPost(orgId, id)`, `getPages(orgId)`, `getMedia(orgId)`, `getTerms(orgId)` — all async, fixture-backed; 10–14 posts, 6 pages, 16 media items, 12 terms for meridian; ~half those counts for other orgs.

- [ ] **Step 1: Data file** — author fixtures (editorial-flavored titles, real-looking slugs/dates). Body = 3–4 paragraphs of plain HTML (`<p>`, `<h2>`, `<ul>`).

- [ ] **Step 2: Posts list** — follow Module Page Pattern. Columns: select, Title (link to `[id]`, bold), Status (`StatusBadge` — published=ok, review=warn, draft=neutral; faceted), Category (faceted), Author, Updated (`date-fns format`), row-actions `DropdownMenu` (Edit / Duplicate / Delete-with-`AlertDialog`, Edit+Delete inside `<Can permission="content.edit">`). `searchKey="title"`, `exportName="posts"`. Header action "New post" gated `content.edit`.

- [ ] **Step 3: `rich-text-editor.tsx`** — Tiptap wrapper:

```tsx
"use client";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Quote, Redo, Undo, Heading2 } from "lucide-react";
import { Toggle } from "@/components/ui/toggle-group"; // or Button variant=ghost
// Toolbar: bold/italic/h2/bullet/ordered/quote/undo/redo buttons bound to editor.chain() commands,
// active state via editor.isActive(...). EditorContent styled with prose-like classes:
// "min-h-[320px] rounded-lg border p-4 focus-within:ring-1 [&_h2]:font-display [&_h2]:text-xl ..."
export function RichTextEditor({ content, onChange }: { content: string; onChange?: (html: string) => void }) {
  const editor = useEditor({ extensions: [StarterKit], content, immediatelyRender: false, onUpdate: ({ editor }) => onChange?.(editor.getHTML()) });
  if (!editor) return null;
  return (/* toolbar + <EditorContent editor={editor} /> */);
}
```

- [ ] **Step 4: Post editor page** — `posts/[id]`: two-column (`lg:grid-cols-[1fr_320px]`): left = title input (large, font-display) + `RichTextEditor`; right sidebar Cards: Status select, slug input, category select, tags input, excerpt textarea, "SEO" card (meta title/description inputs + Google-style preview). RHF+Zod (`z.object({ title: z.string().min(3), slug: z.string().regex(/^[a-z0-9-]+$/), excerpt: z.string().max(240), status: z.enum(["draft","review","published"]), category: z.string(), body: z.string() })`); Save button (gated `content.edit`) toasts "Post saved (demo)". Unknown id → `notFound()`.

- [ ] **Step 5: Pages, Media, Taxonomy** — Pages: DataTable (Title, Path mono, Status, Updated). Media: toolbar (search + kind ToggleGroup) + responsive grid of tiles (aspect-video, `style={{ background: item.tone }}`, kind icon, name + size caption, hover overlay with view/delete) + upload `Dialog` with dashed dropzone (visual only, toasts on "upload"). Taxonomy: two Cards (Categories / Tags) each a simple list with count badges + inline add-input + delete on hover (local state only).

- [ ] **Step 6: Verify + commit** — build passes; all four screens render for all orgs; role=viewer hides New post/Edit/Delete.

```bash
git add -A && git commit -m "feat: add CMS module - posts, tiptap editor, pages, media library, taxonomy"
```

---

### Task 10: CRM module

**Files:**
- Create: `lib/data/crm.ts`, `components/shared/kanban.tsx`, and under `app/[org]/crm/`: `contacts/page.tsx`, `contacts/contacts-table.tsx`, `contacts/[id]/page.tsx`, `companies/page.tsx`, `companies/companies-table.tsx`, `deals/page.tsx`, `deals/deals-board.tsx`, plus `loading.tsx`/`error.tsx`/`not-found.tsx`

**Interfaces:**
- Produces (in `lib/data/crm.ts`):
  - `Contact = { id: string; name: string; email: string; phone: string; company: string; title: string; status: "lead" | "active" | "churned"; owner: string; lastActivity: string }`
  - `Company = { id: string; name: string; domain: string; industry: string; size: string; deals: number; value: number /* cents */ }`
  - `DealStage = "qualified" | "meeting" | "proposal" | "negotiation" | "won"` · `DEAL_STAGES: { id: DealStage; label: string }[]`
  - `Deal = { id: string; name: string; company: string; value: number; stage: DealStage; owner: string; closeDate: string }`
  - `ContactActivity = { id: string; title: string; description: string; timestamp: string }`
  - `getContacts`, `getContact(orgId, id)`, `getContactActivity(orgId, id)`, `getCompanies`, `getDeals` — 12+ contacts, 8 companies, 14 deals for meridian.
- Produces (component): `<Kanban columns={{ id, label, items: { id, content: ReactNode }[] }[]} onMove={(itemId, toColumnId) => void}>` — generic dnd-kit board.

- [ ] **Step 1: Data file** — author fixtures. Deal values in cents; `formatMoney` for display.

- [ ] **Step 2: Contacts** — pattern table: select, Name (Avatar initials + name + email stacked; link to detail), Company, Title, Status (StatusBadge lead=info/active=ok/churned=neutral; faceted), Owner (faceted), Last activity. Create sheet: RHF+Zod form (name/email/phone/company select/title/status radio) → toast.

- [ ] **Step 3: Contact detail** — header card (large initials avatar, name in font-display, title @ company, email/phone with icons, status badge, Edit button gated `crm.edit`); `Tabs`: Activity (`Timeline` from `getContactActivity`), Deals (mini table of this contact's company deals), Notes (textarea + static list).

- [ ] **Step 4: `kanban.tsx`** — dnd-kit generic board:

```tsx
"use client";
import { DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
// Columns: flex row of min-w-72 droppable columns (useDroppable id=col.id), header = label + count badge,
// items: useDraggable id=item.id, Card with grab cursor, opacity-50 while dragging, DragOverlay clone.
// onDragEnd: over && onMove(String(active.id), String(over.id)).
```

- [ ] **Step 5: Deals board** — `deals-board.tsx` client component: `useState(deals)`; map `DEAL_STAGES` → kanban columns; card content: deal name, company muted, `formatMoney(value)` mono, owner initials avatar, close date; `onMove` updates local state + toast; per-column footer shows stage total value. Page header action "New deal" gated `crm.edit`. Won column header gets `text-chart-3`.

- [ ] **Step 6: Companies** — table: Name (favicon-style initials tile), Domain (mono, muted), Industry (faceted), Size, Open deals, Pipeline value (mono, right-aligned).

- [ ] **Step 7: Verify + commit** — build passes; kanban drag persists across columns in-session; viewer role: no New deal/Edit.

```bash
git add -A && git commit -m "feat: add CRM module - contacts, companies, dnd-kit deals kanban"
```

---

### Task 11: Warehouse module

**Files:**
- Create: `lib/data/warehouse.ts`, and under `app/[org]/warehouse/`: `inventory/page.tsx`, `inventory/inventory-table.tsx`, `inventory/[id]/page.tsx`, `locations/page.tsx`, `movements/page.tsx`, `movements/movements-table.tsx`, plus `loading.tsx`/`error.tsx`/`not-found.tsx`

**Interfaces:**
- Produces (in `lib/data/warehouse.ts`):
  - `Product = { id: string; sku: string; name: string; category: string; location: string; stock: number; reorderPoint: number; capacity: number; unitCost: number; status: "in_stock" | "low" | "out" }` (status derived when authoring: `stock === 0 → out`, `stock <= reorderPoint → low`)
  - `Location = { id: string; name: string; type: "warehouse" | "store" | "transit"; address: string; skus: number; utilization: number /* 0-100 */ }`
  - `Movement = { id: string; sku: string; product: string; kind: "inbound" | "outbound" | "transfer" | "adjustment"; qty: number; from: string; to: string; at: string; by: string }`
  - `getInventory`, `getProduct(orgId, id)`, `getLocations`, `getMovements` — 15+ products, 4 locations, 18 movements for meridian.

- [ ] **Step 1: Data file** — SKUs like `MT-1102`; include 2–3 low and 1 out-of-stock per org.

- [ ] **Step 2: Inventory** — overview strip above table: 4 StatCards (Total SKUs, Stock value, Low stock, Out of stock). Table: select, SKU (mono), Product (link), Category (faceted), Location (faceted), Stock — cell renders count + `Progress value={stock/capacity*100}` with color `low→chart-4`, `out→destructive`, Status (StatusBadge in_stock=ok/low=warn/out=bad; faceted), Unit cost (mono right). Row actions: Adjust stock (dialog with +/- qty input → toast), gated `warehouse.edit`.

- [ ] **Step 3: Product detail** — header (name, SKU mono badge, status); grid: "Stock by location" Card (per-location rows + Progress), "Details" Card (category, cost, reorder point, capacity), "Recent movements" Card (`Timeline` filtered to this SKU), `BarChartCard title="Stock trend"` (6 months, single series).

- [ ] **Step 4: Locations** — card grid (not table): each Location Card with type icon + StatusBadge(type, info/neutral), address muted, skus count, utilization `Progress` + %, "View inventory" ghost button linking to inventory.

- [ ] **Step 5: Movements** — table: When (date-fns `formatDistanceToNow`), Kind (StatusBadge inbound=ok/outbound=info/transfer=neutral/adjustment=warn; faceted), SKU mono, Product, Qty (signed, mono: `+120` / `−45`), From → To, By. `searchKey="product"`.

- [ ] **Step 6: Verify + commit.**

```bash
git add -A && git commit -m "feat: add warehouse module - inventory, product detail, locations, movements"
```

---

### Task 12: Procurement module

**Files:**
- Create: `lib/data/procurement.ts`, and under `app/[org]/procurement/`: `suppliers/page.tsx`, `suppliers/suppliers-table.tsx`, `orders/page.tsx`, `orders/orders-table.tsx`, `orders/[id]/page.tsx`, plus `loading.tsx`/`error.tsx`/`not-found.tsx`

**Interfaces:**
- Produces (in `lib/data/procurement.ts`):
  - `Supplier = { id: string; name: string; contact: string; email: string; category: string; rating: 1|2|3|4|5; onTime: number /* % */; openOrders: number }`
  - `PoStatus = "draft" | "pending_approval" | "approved" | "shipped" | "received" | "cancelled"`
  - `PurchaseOrder = { id: string; number: string; supplier: string; status: PoStatus; total: number; currency: string; created: string; expected: string; lines: { sku: string; description: string; qty: number; unitPrice: number }[]; approvals: { step: string; by?: string; at?: string; state: "done" | "current" | "pending" }[] }`
  - `getSuppliers`, `getOrders`, `getOrder(orgId, id)` — 8 suppliers, 10 POs (mixed statuses, 3–6 lines each) for meridian.

- [ ] **Step 1: Data file** — PO numbers `PO-2038`…; approvals ladder: Requested → Manager approval → Finance approval → Sent to supplier.

- [ ] **Step 2: Suppliers** — table: Name (initials tile + contact stacked), Category (faceted), Rating (5 Lucide `Star`s, filled = rating, `text-chart-4`), On-time % (mono + Progress), Open orders, row actions gated `procurement.edit`.

- [ ] **Step 3: Purchase orders** — table: select, Number (mono, link), Supplier (faceted), Status (StatusBadge: draft=neutral, pending_approval=warn, approved=info, shipped=info, received=ok, cancelled=bad; faceted), Total (mono right, `formatMoney`), Created, Expected. Header action "New PO" gated `procurement.edit`.

- [ ] **Step 4: PO detail** — header: number (font-display) + status badge + actions: "Approve" `Button` gated `<Can permission="procurement.approve">` (visible only when status pending_approval; toasts), "Download PDF" ghost (toast "demo"). Grid `lg:grid-cols-[1fr_320px]`: left Card = line-items `Table` (SKU mono, description, qty, unit price, line total) + totals footer (subtotal/tax 10%/total, mono); right column: "Approval flow" Card — vertical stepper from `approvals` (done=check circle `text-chart-3`, current=pulsing dot `text-primary`, pending=muted circle), "Supplier" Card, "Dates" Card. Unknown id → `notFound()`.

- [ ] **Step 5: Verify + commit.**

```bash
git add -A && git commit -m "feat: add procurement module - suppliers, purchase orders, approval flow"
```

---

### Task 13: Accounting module

**Files:**
- Create: `lib/data/accounting.ts`, and under `app/[org]/accounting/`: `invoices/page.tsx`, `invoices/invoices-table.tsx`, `invoices/[id]/page.tsx`, `expenses/page.tsx`, `expenses/expenses-table.tsx`, `reports/page.tsx`, `accounts/page.tsx`, `accounts/accounts-table.tsx`, plus `loading.tsx`/`error.tsx`/`not-found.tsx`

**Interfaces:**
- Produces (in `lib/data/accounting.ts`):
  - `Invoice = { id: string; number: string; client: string; clientAddress: string; status: "draft" | "sent" | "paid" | "overdue"; issued: string; due: string; lines: { description: string; qty: number; rate: number }[]; taxRate: number }`
  - `Expense = { id: string; vendor: string; category: string; amount: number; date: string; method: "card" | "transfer" | "cash"; status: "pending" | "approved" | "reimbursed" }`
  - `Account = { code: string; name: string; type: "asset" | "liability" | "equity" | "revenue" | "expense"; balance: number; children?: Account[] }`
  - `getInvoices`, `getInvoice(orgId, id)`, `getExpenses`, `getAccounts`, `getPnl(orgId): Promise<{ month: string; income: number; expenses: number }[]>`, `getCashflow(orgId): Promise<{ month: string; inflow: number; outflow: number }[]>` — 12 invoices, 15 expenses, 2-level account tree, 6 months of report data for meridian.

- [ ] **Step 1: Data file.** Invoice numbers `INV-1180`…

- [ ] **Step 2: Invoices** — table: select, Number (mono, link), Client, Status (draft=neutral/sent=info/paid=ok/overdue=bad; faceted), Issued, Due (overdue rows: due cell `text-destructive`), Total (computed from lines+tax, mono right). Stats strip: Outstanding, Overdue, Paid this month, Avg. days to pay.

- [ ] **Step 3: Printable invoice detail** — `invoices/[id]/page.tsx`: top action bar (`print:hidden`): back link, status badge, "Mark paid" gated `accounting.edit`, "Print / PDF" button (`onClick={() => window.print()}` — needs tiny client component). Below: the invoice document as a white Card (`print:shadow-none print:border-0`): org name in font-display + "INVOICE" + number mono; addresses two-column (from org / to client); dates row; lines table; totals block right-aligned (subtotal, tax, total in font-display text-2xl); footer note. Add print rule in `globals.css`: `@media print { body { background: white } }` (sidebar/topbar already `print:hidden`).

- [ ] **Step 4: Expenses** — table: select, Vendor, Category (faceted), Date, Method (mono; faceted), Status (pending=warn/approved=info/reimbursed=ok; faceted), Amount (mono right). Header action "Add expense" gated `accounting.edit` → sheet form (vendor, amount, category select, date `Calendar` popover, method radio) → toast.

- [ ] **Step 5: Reports** — `Tabs`: "Profit & Loss" (period `Select` mock + `BarChartCard stacked data=getPnl series=[income,expenses]` + summary table: income/expenses/net by month with net colored) and "Cash flow" (`AreaChartCard data=getCashflow series=[inflow,outflow]` + StatCards: Cash on hand, Runway, Burn).

- [ ] **Step 6: Chart of accounts** — tree table (plain shadcn Table, not DataTable): parent rows bold with chevron toggle (client component, `useState<Set<string>>` for expanded), children indented `pl-8`, Code mono, Type (StatusBadge asset=info/liability=warn/equity=neutral/revenue=ok/expense=bad), Balance mono right (negatives in destructive).

- [ ] **Step 7: Verify + commit** — verify print preview of an invoice hides all chrome.

```bash
git add -A && git commit -m "feat: add accounting module - invoices with print view, expenses, reports, chart of accounts"
```

---

### Task 14: Settings module

**Files:**
- Create under `app/[org]/settings/`: `layout.tsx` (sub-nav), `general/page.tsx`, `members/page.tsx`, `members/members-table.tsx`, `members/invite-dialog.tsx`, `roles/page.tsx`, `roles/roles-matrix.tsx`, `billing/page.tsx`, `appearance/page.tsx`, plus `loading.tsx`/`error.tsx`

**Interfaces:**
- Consumes: `getMembers`, `ROLES`, `PERMISSIONS`, `rolePermissions`, `can`, org context

- [ ] **Step 1: Settings layout** — left vertical sub-nav (General/Members/Roles/Billing/Appearance) + content area; horizontal scroll tabs on mobile.

- [ ] **Step 2: General** — RHF+Zod form Card: org name, slug (mono, disabled + hint), timezone select, currency select, "Danger zone" Card with destructive "Delete organization" button → `AlertDialog` (confirm does nothing but toast; gated `settings.edit`).

- [ ] **Step 3: Members** — DataTable: Name (avatar+email stacked), Role (Select inline — disabled unless `can(role,"members.manage")`), Status (active=ok/invited=warn), Joined; row action "Remove" (AlertDialog, gated `members.manage`). Header action "Invite member" → `invite-dialog.tsx`: email input + role select + permission preview list (updates from `rolePermissions(selected)`) → toast.

- [ ] **Step 4: Roles matrix — `roles-matrix.tsx`**:

```tsx
"use client";
// Table: rows = PERMISSIONS (grouped by module prefix with section header rows),
// columns = ROLES. Cell = <Switch checked={state[role].includes(perm)}
// disabled={role === "owner" || !can(currentRole, "roles.manage")} onCheckedChange={toggle}/>.
// State initialised from rolePermissions(role) per role; "Reset to defaults" ghost button;
// "Save changes" button (gated roles.manage) → toast("Permissions saved (demo)").
```

Owner column locked (always all, switches disabled with tooltip "Owner always has full access").

- [ ] **Step 5: Billing** — current-plan Card (plan name font-display, price, renewal date, usage Progress bars: members/storage/API calls) + 3-plan comparison grid (Starter/Growth/Scale Cards, feature checklists, current plan outlined `border-primary`, others "Upgrade" button → toast) + billing-history mini table (5 rows: date, description, amount mono, paid badge).

- [ ] **Step 6: Appearance** — theme picker (three preview Cards: Light/Dark/System — mini mock thumbnails drawn with divs, click sets `setTheme`) + accent swatch row (shows each org accent; clicking toasts "Accent is set per organization — see docs/theming.md") + density radio (comfortable/compact, toast demo).

- [ ] **Step 7: Verify + commit** — as viewer: role selects disabled, matrix switches disabled, danger zone hidden.

```bash
git add -A && git commit -m "feat: add settings module - general, members, roles matrix, billing, appearance"
```

---

### Task 15: Auth screens

**Files:**
- Create: `app/(auth)/layout.tsx`, `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`, `app/(auth)/forgot-password/page.tsx`

- [ ] **Step 1: Auth layout** — split screen: left panel (hidden on mobile) `bg-sidebar` with oversized Fraunces wordmark "Folio", tagline, small testimonial card; right panel centers the form Card, `ThemeToggle` top-right.

- [ ] **Step 2: Three forms** — RHF+Zod each. Login: email+password+remember checkbox, submit → `router.push("/meridian/dashboard")`; "Continue with Google/GitHub" outline buttons (toast "demo"). Register: name/email/password with zod strength refinement + error display, submit → dashboard. Forgot: email → success state swap ("Check your inbox" EmptyState). Cross-links between all three.

- [ ] **Step 3: Verify + commit** — `/login` renders, submit navigates.

```bash
git add -A && git commit -m "feat: add auth screens - login, register, forgot password"
```

---

### Task 16: Polish pass — both themes, print, empty/edge states

**Files:**
- Modify: whatever the pass turns up

- [ ] **Step 1: Systematic browser sweep** — every route × light/dark × (desktop, ~390px mobile). Checklist per screen: no unreadable contrast, no layout overflow, skeletons match layout shape, tables collapse acceptably on mobile (DataTable wrapper scrolls horizontally: ensure `overflow-x-auto`), charts recolor with org accent, focus rings visible. A11y on custom composites: kanban cards get `role="button"` + keyboard focus + `aria-roledescription="draggable deal"`; roles-matrix switches get `aria-label="{permission} for {role}"`; icon-only buttons get `aria-label`/`sr-only` text.
- [ ] **Step 2: Fix everything found; verify invoice print preview again.**
- [ ] **Step 3: Full gate** — `npm test && npm run lint && npx tsc --noEmit && npm run build` all pass.

```bash
git add -A && git commit -m "fix: polish pass across themes, breakpoints, print"
```

---

### Task 17: Docs + README

**Files:**
- Create: `README.md`, `docs/setup.md`, `docs/theming.md`, `docs/tenancy.md`, `docs/rbac.md`, `docs/data-layer.md`

- [ ] **Step 1: README** — hero blurb, feature list (~40 screens, 6 modules, multi-tenant scaffold, RBAC demo, light/dark), quickstart (`npm i && npm run dev`), screens index table (route → description), stack table, links to docs/, license note (buyer license placeholder — flag for user to fill).
- [ ] **Step 2: Guides** — `setup.md`: requirements, scripts, project structure walkthrough. `theming.md`: token table (each CSS var + role), how to change accent/fonts/radius, per-org accent mechanism. `tenancy.md`: how `[org]` scoping works, middleware walkthrough, exact steps to wire real tenant resolution. `rbac.md`: roles/permissions tables, `can`/`<Can>`/`useRole` API, how to back it with real auth. `data-layer.md`: file-per-module convention, the swap recipe (replace fixture bodies with fetch, keep signatures), worked example converting `getContacts` to a real API call.
- [ ] **Step 3: Final full gate + commit**

Run: `npm test && npm run lint && npx tsc --noEmit && npm run build` — Expected: all pass.

```bash
git add -A && git commit -m "docs: add README and buyer guides"
```

---

## Success criteria (from spec)

- `npm install && npm run dev` works with zero config; all screens complete in both themes for all three orgs.
- Org switcher, "view as role", theme toggle, ⌘K, kanban drag, invoice print all demonstrably work.
- shadcn CLI can add a new component without conflict (`npx shadcn@latest add accordion` as smoke test).
- `npm test`, lint, typecheck, build all clean.
