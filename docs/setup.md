# Setup

## Requirements

- Node.js 18.18+ (20+ recommended)
- npm (lockfile is npm; pnpm/yarn work if you regenerate it)

## Install & run

```bash
npm install
npm run dev
```

No env vars, no database, no services. The root page redirects to
`/meridian/dashboard`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on :3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Vitest — the RBAC suite in `lib/rbac.test.ts` |

## Project structure

```
app/
  (auth)/                 # login, register, forgot-password (visual only)
  [org]/                  # everything tenant-scoped
    layout.tsx            # org lookup, accent override, app shell
    dashboard/ content/ crm/ warehouse/ procurement/ accounting/ settings/
  layout.tsx              # fonts, ThemeProvider, Toaster
middleware.ts             # subdomain → /[org] rewrite stub
components/
  ui/                     # shadcn primitives (owned, CLI-compatible)
  layout/                 # sidebar, topbar, org switcher, ⌘K palette
  data-table/             # TanStack wrapper: toolbar, facets, pagination, CSV
  charts/                 # area / bar / donut wrappers over shadcn chart
  shared/                 # page-header, stat-card, kanban, timeline, <Can>, contexts
lib/
  data/                   # one file per module: types + async mock providers
  rbac.ts                 # roles, permissions, can()
docs/                     # these guides
```

## Adding shadcn components

`components.json` is kept CLI-compatible:

```bash
npx shadcn@latest add accordion
```

drops the file into `components/ui/` with the template's tokens applied.
