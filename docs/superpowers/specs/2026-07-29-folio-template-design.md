# Folio — Editorial Admin Template (Design Spec)

**Date:** 2026-07-29
**Status:** Approved by user
**Working name:** "Folio" (placeholder; rename is a find-and-replace + logo swap)

## 1. What this is

A commercial Next.js admin/SaaS **UI template** sold on template marketplaces.
It ships ~40 polished screens across six modules (CMS, CRM, Warehouse,
Procurement, Accounting, plus Dashboard), a reusable component library,
light/dark mode, a full multi-tenant routing scaffold, and RBAC-gated UI —
all driven by a typed **mock data layer**. There is no real database, auth,
or backend; buyers wire those in per project.

### Goals
- Distinctive "editorial minimal" look that stands out from generic Tailwind dashboards.
- Every component production-quality, reusable, and owned (no kit lock-in).
- Buyer-familiar conventions: shadcn/ui structure, `components.json`, standard folder layout.
- Swapping mock data for a real API = editing function bodies in `lib/data/`, nothing else.

### Non-goals (explicit)
- No real authentication, database, payments, or API routes with business logic.
- No real accounting/inventory engines (no double-entry ledger, no stock valuation).
- No monorepo. Single app.

## 2. Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js 15, App Router, TypeScript strict | Market standard |
| Styling | Tailwind CSS v4, OKLCH design tokens as CSS variables | Themeable, modern |
| Components | shadcn/ui conventions — components copied into `components/ui/`, `components.json` kept CLI-compatible | Buyers can extend with the shadcn CLI |
| Data grids | TanStack Table v8 | User-pinned |
| Charts | Recharts via shadcn chart wrappers | Inherits design tokens; Tremor rejected because it imposes its own design language |
| Icons | Lucide | User-pinned |
| Forms | React Hook Form + Zod | User-pinned |
| Dark mode | next-themes (class strategy) | Standard |
| Rich text | Tiptap (StarterKit), styled to match | CMS editor |
| Drag & drop | @dnd-kit | CRM deals kanban |
| Fonts | Fraunces (display serif, headings) + Geist Sans (UI) + Geist Mono (tabular numbers, code) | Editorial voice; all OFL/MIT |

All dependencies MIT/OFL/ISC — safe for commercial resale.

## 3. Design language ("editorial minimal")

- Warm paper-tinted neutral scale (not pure gray), ink-dark mode (near-black,
  not #000), defined in OKLCH CSS variables in `app/globals.css`.
- One confident accent: deep persimmon by default. The accent is a CSS
  variable and is **per-tenant themeable** (each mock org sets its own).
- Fraunces for page titles and stat figures; Geist Sans for UI chrome;
  Geist Mono for table numbers, IDs, and code.
- Generous whitespace, hairline borders, restrained shadows. Charts use the
  token palette only.
- Both themes first-class: every screen designed and checked in light and dark.

## 4. Structure

```
app/
  (auth)/
    login/  register/  forgot-password/      # visual-only auth screens
  [org]/
    layout.tsx                               # app shell + org context + tenant theme
    dashboard/
    content/                                 # CMS module
      posts/  posts/[id]/  pages/  media/  taxonomy/
    crm/
      contacts/  contacts/[id]/  companies/  deals/          # deals = kanban
    warehouse/
      inventory/  inventory/[id]/  locations/  movements/
    procurement/
      suppliers/  orders/  orders/[id]/       # PO detail: line items + approval timeline
    accounting/
      invoices/  invoices/[id]/               # printable invoice detail
      expenses/  reports/  accounts/          # P&L + cashflow; chart of accounts
    settings/
      general/  members/  roles/  billing/  appearance/
middleware.ts                                # subdomain → /[org] rewrite stub, documented
components/
  ui/                                        # shadcn primitives
  layout/                                    # sidebar, topbar, org-switcher, ⌘K palette, notifications
  data-table/                                # TanStack wrapper + toolbar, faceted filters, pagination, CSV export
  charts/                                    # area, bar, line, donut wrappers
  shared/                                    # page-header, stat-card, empty-state, status-badge, timeline, kanban
lib/
  data/                                      # one file per module: types + async mock providers
  rbac.ts                                    # permissions, can(), <Can>
  utils.ts
docs/                                        # setup, theming, tenancy, rbac, data-layer guides
```

## 5. Multi-tenancy scaffold

- Three mock orgs (distinct names, data, accent colors) to prove scoping.
- `[org]` route param scopes every URL; org context provider in `[org]/layout.tsx`.
- Working org-switcher in the sidebar (navigates to same page under other org).
- `middleware.ts` contains a working localhost subdomain rewrite
  (`acme.localhost:3000` → `/acme`) with comments marking where production
  domain logic and tenant resolution plug in.
- Tenant theming: org accent color applied as CSS variable in org layout.
- Members list + invite dialog + pending-invites UI under `settings/members`.

## 6. RBAC

- Roles: Owner, Admin, Manager, Member, Viewer.
- `lib/rbac.ts`: permission strings typed as a union (e.g. `"posts.edit"`,
  `"invoices.approve"`), role→permission map, `can(role, permission)`,
  and a `<Can permission>` component that hides (or optionally disables) children.
- Screens: editable permission-matrix grid (roles × permissions) under
  `settings/roles`.
- **"View as role" switcher** in the user menu — changes the demo viewer's role
  so RBAC gating is visible live across the app. Key demo differentiator.

## 7. Module anatomy (uniform)

Every module follows the same pattern so buyers learn it once:

1. **Overview**: stat cards + one or two charts + recent-activity table.
2. **List view(s)**: full DataTable — sorting, text + faceted filtering,
   pagination, column visibility, row selection, bulk actions, CSV export.
3. **Detail view**: entity header, tabbed or sectioned content, related lists.
4. **Create/edit**: RHF + Zod forms in sheets/dialogs (pages for large forms
   like the post editor and PO builder).
5. `loading.tsx` skeletons, `error.tsx`, `not-found.tsx` for each module.

Module-specific highlights:
- **Dashboard**: KPI stat cards, revenue area chart, module quick links, activity feed.
- **CMS**: Tiptap post editor with slug/status/SEO sidebar; media library grid with
  upload dropzone (mock); pages list; categories/tags management.
- **CRM**: deals kanban with @dnd-kit drag between stages; contact detail with
  activity timeline; companies with logo avatars.
- **Warehouse**: inventory with stock-level bars and low-stock badges; stock
  movements log; locations grid.
- **Procurement**: PO detail with line items, totals, status/approval timeline;
  supplier directory with ratings.
- **Accounting**: printable invoice detail (print stylesheet); P&L and cashflow
  report screens with charts + period picker; chart of accounts tree table.

## 8. Mock data layer

- `lib/data/<module>.ts`: exported entity types + async functions
  (`getPosts(orgId)`, `getDeals(orgId)`, …) that resolve hand-authored,
  deterministic fixtures after a small artificial delay.
- No faker at runtime; fixtures are curated for realism (names, amounts, dates).
- Every function takes `orgId` so tenancy is exercised end-to-end.
- `docs/data-layer.md` documents the swap-to-real-API recipe.

## 9. Quality bar

- ESLint + Prettier + strict TypeScript, zero errors.
- One small Vitest suite for `rbac.can()` — the only real logic in the template.
- Accessibility: Radix primitives, focus states, `aria` on custom composites
  (kanban, matrix grid), color-contrast-checked tokens in both themes.
- README + `docs/` guides: setup, theming, tenancy, RBAC, data layer.

## 10. Success criteria

- `npm install && npm run dev` works with zero config.
- All ~40 screens complete in both themes with no placeholder content.
- Org switcher, role switcher, and dark-mode toggle all visibly work in demo.
- A buyer can add a shadcn component via CLI without conflicts.
- Lint, typecheck, and tests pass clean.
