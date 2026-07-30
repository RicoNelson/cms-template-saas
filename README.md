# Folio — Editorial Admin Template

A Next.js 15 admin/SaaS UI template with an editorial-minimal design language:
warm paper neutrals, a confident per-tenant accent, Fraunces display type, and
hairline borders instead of heavy chrome. Six modules, 40+ polished screens and
states, all driven by a typed mock-data layer — wire in your own backend by
editing function bodies, not components.

## Features

- **Six modules** — Dashboard, CMS (Tiptap editor), CRM (dnd-kit kanban), Warehouse, Procurement, Accounting (printable invoices) — plus a full Settings area.
- **Multi-tenant scaffold** — three demo orgs, org-scoped routing (`/[org]/…`), working org switcher, subdomain rewrite middleware stub, per-tenant accent theming.
- **RBAC-gated UI** — five roles, typed permission strings, `can()` + `<Can>` gate, an editable roles matrix, and a live "View as role" switcher in the user menu.
- **Owned components** — shadcn/ui conventions with `components.json` kept CLI-compatible; DataTable (sorting, faceted filters, selection, CSV export), chart wrappers, kanban, timeline, stat cards.
- **Light & dark themes** — OKLCH design tokens, both themes first-class, print stylesheet for invoices.
- **Zero config** — no database, no auth provider, no env vars. `npm install && npm run dev`.

## Quickstart

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to
`/meridian/dashboard`. Also try `northwind` and `atelier`, or the auth screens
at `/login`.

Scripts: `dev`, `build`, `start`, `lint`, `test` (Vitest, RBAC suite),
`typecheck`.

## Demo tour

1. **Org switcher** (sidebar header) — same screen, different tenant: data, accent color, and plan change.
2. **View as role** (user menu → View as role) — switch to *viewer* and watch edit buttons, danger zones, and matrix switches disappear or disable.
3. **⌘K** — command palette over every screen.
4. **Deals board** (CRM → Deals) — drag cards between stages.
5. **Invoice print** (Accounting → Invoices → any invoice → Print / PDF) — chrome disappears, document prints clean even from dark mode.

## Screens

| Route | Screen |
|---|---|
| `/login` · `/register` · `/forgot-password` | Auth (visual only) |
| `/[org]/dashboard` | KPIs, revenue chart, segment donut, activity feed |
| `/[org]/content/posts` · `/posts/[id]` | Posts table · Tiptap editor with SEO sidebar |
| `/[org]/content/pages` · `/media` · `/taxonomy` | Pages, media library grid, categories & tags |
| `/[org]/crm/contacts` · `/contacts/[id]` | Contacts table · detail with activity timeline |
| `/[org]/crm/companies` · `/deals` | Companies · kanban deals board |
| `/[org]/warehouse/inventory` · `/inventory/[id]` | Stock levels · product detail with movements |
| `/[org]/warehouse/locations` · `/movements` | Location cards · movements log |
| `/[org]/procurement/suppliers` · `/orders` · `/orders/[id]` | Suppliers · POs · PO detail with approval flow |
| `/[org]/accounting/invoices` · `/invoices/[id]` | Invoices · printable invoice document |
| `/[org]/accounting/expenses` · `/reports` · `/accounts` | Expenses · P&L + cashflow · chart of accounts |
| `/[org]/settings/*` | General, members, roles matrix, billing, appearance |

Every module ships `loading.tsx` skeletons, `error.tsx`, and `not-found.tsx`.

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js (App Router) · React · TypeScript strict |
| Styling | Tailwind CSS v4, OKLCH tokens as CSS variables |
| Components | shadcn/ui conventions, all owned in `components/` |
| Tables | TanStack Table v8 |
| Charts | Recharts via shadcn chart wrappers |
| Forms | React Hook Form + Zod |
| Rich text | Tiptap (StarterKit) |
| Drag & drop | @dnd-kit |
| Fonts | Fraunces · Geist Sans · Geist Mono (OFL/MIT) |

All dependencies are MIT/OFL/ISC licensed.

## Guides

- [Setup & project structure](docs/setup.md)
- [Theming & design tokens](docs/theming.md)
- [Multi-tenancy](docs/tenancy.md)
- [RBAC](docs/rbac.md)
- [Data layer & wiring a real API](docs/data-layer.md)

## License

<!-- TODO(seller): replace with your marketplace's buyer license before publishing. -->
License terms to be supplied with your purchase.
