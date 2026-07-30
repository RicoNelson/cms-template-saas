# Multi-tenancy

Tenancy is a routing + data-scoping scaffold. There is no tenant database —
three fixture orgs prove the wiring end to end.

## How scoping works

- Every app URL lives under `/[org]/…` (`/meridian/dashboard`).
- `app/[org]/layout.tsx` resolves the slug with `getOrg(slug)`, 404s unknown
  slugs, applies the org accent, and provides the org to client components via
  `<OrgProvider>` / `useOrg()` (`components/shared/org-context.tsx`).
- Every data function takes `orgId` as its first argument, so each tenant sees
  its own fixtures: `getPosts("meridian")` ≠ `getPosts("northwind")`.
- The org switcher (sidebar header) navigates to the same sub-path under the
  selected org.

## Demo orgs

Defined in `lib/data/orgs.ts`:

| Slug | Name | Plan | Accent |
|---|---|---|---|
| `meridian` | Meridian Trading Co. | Scale | Persimmon |
| `northwind` | Northwind Supply | Growth | Blue |
| `atelier` | Atelier Verde | Starter | Green |

Add a tenant by appending an `Org` entry (slug, name, accents, plan,
initials) and giving it data in the `lib/data/*` fixture maps — modules fall
back to the meridian fixtures when a slug has no entry.

## Subdomain rewrites (middleware.ts)

`middleware.ts` ships a working localhost subdomain rewrite:

- `localhost:3000` and `127.0.0.1:3000` (the `APP_HOSTS` set) use path-based
  tenancy — URLs stay `/[org]/…`.
- Any other host is treated as a tenant subdomain:
  `meridian.localhost:3000/dashboard` rewrites internally to
  `/meridian/dashboard`. Try it — browsers resolve `*.localhost` without
  `/etc/hosts` changes.

## Wiring real tenancy

1. **Domains** — replace `APP_HOSTS` with your production apex domains
   (`app.example.com`), and keep the subdomain branch for
   `{tenant}.example.com`.
2. **Resolution** — don't trust the subdomain verbatim: look it up against
   your tenant store (DB/API) inside the middleware, and rewrite only on a
   match. The comment block in `middleware.ts` marks the spot.
3. **Org lookup** — swap `getOrg()` in `lib/data/orgs.ts` for a real fetch.
   The layout already 404s on `undefined`.
4. **Membership** — replace `getMembers()` and gate access by the signed-in
   user's membership before rendering the org layout.
