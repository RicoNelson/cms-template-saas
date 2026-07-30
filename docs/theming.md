# Theming

All colors are OKLCH CSS variables defined in `app/globals.css` — components
never hard-code color values. Change the variables, the whole template follows,
in both themes.

## Token reference

| Variable | Role |
|---|---|
| `--background` / `--foreground` | Page canvas (warm paper) and ink |
| `--card`, `--popover` (+ `-foreground`) | Surfaces |
| `--primary` / `--primary-foreground` | Accent — buttons, active states. Overridden per tenant |
| `--secondary`, `--muted`, `--accent` (+ `-foreground`) | Quiet fills, hovers, muted text |
| `--destructive` | Errors, danger zones |
| `--border`, `--input`, `--ring` | Hairlines and focus rings |
| `--chart-1` … `--chart-5` | Chart series. `--chart-1` follows the tenant accent |
| `--sidebar*` | Sidebar surface, borders, and accent variants |
| `--radius` | Corner radius scale |

Light values live under `:root`, dark under `.dark` (class strategy via
`next-themes`). Edit both when you change a token.

## Fonts

Three font variables, wired in `app/layout.tsx` via `next/font`:

- `--font-display` — Fraunces. Headings (`h1`, `h2`, `.font-display`) and stat figures.
- `--font-sans` — Geist Sans. UI chrome and body.
- `--font-mono` — Geist Mono. Table numbers, IDs, code.

To swap a font, change the import in `app/layout.tsx`; the variables keep the
rest of the app in sync. The `@layer base` rule in `globals.css` maps
headings to `--font-display`.

## Changing the default accent

Replace the `--primary`, `--ring`, `--sidebar-primary`, and `--chart-1` values
in `:root`/`.dark`. Note the per-tenant override below wins inside `/[org]`
routes.

## Per-tenant accent

Each org in `lib/data/orgs.ts` carries `accent` / `accentDark` OKLCH strings.
`app/[org]/layout.tsx` applies the accent as inline CSS variables
(`--primary`, `--sidebar-primary`, `--ring`, `--chart-1`) around the whole
app shell, so switching orgs re-tints buttons, focus rings, active nav, and
the lead chart series. Add a tenant = add an entry there (see
[tenancy.md](tenancy.md)).

## Print

`@media print` in `globals.css` forces light ink and a white background even
when printing from dark mode. App chrome (sidebar, topbar, action bars) is
tagged `print:hidden`; the invoice detail card drops its border and shadow.

## Radius & density

`--radius` drives the shadcn radius scale (`rounded-lg` etc. read from it).
The appearance page's density picker is a demo stub — wire it to a class on
`<body>` if you need real compact tables.
