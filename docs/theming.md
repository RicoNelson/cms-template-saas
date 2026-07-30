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
| `--chart-1` / `--chart-2` | The two categorical series slots (see below) |
| `--chart-3` … `--chart-5` | Ordinal continuation of the accent, for parts-of-a-whole |
| `--status-good/warning/serious/critical` | Reserved state colours — never a series |
| `--sidebar*` | Sidebar surface, borders, and accent variants |
| `--radius` | Corner radius scale |

Light values live under `:root`, dark under `.dark` (class strategy via
`next-themes`). Edit both when you change a token.

## Chart colour

Every chart in the template has **at most two series**, so the categorical scale
is two slots, not a five-hue rainbow:

- `--chart-1` — the tenant accent, the series you want read first.
- `--chart-2` — an achromatic ink. It reads as "the other one" without competing
  for attention, and because it carries no hue it stays separable from *any*
  tenant accent. That matters: no single additional hue is colour-vision-safe
  against all three demo accents at once, so a hue here would break for some
  tenants.

Validated with the palette checks in both themes for all three orgs: worst
colour-vision ΔE 10.9, worst normal-vision ΔE 17.5 (floors are 8 and 15), every
slot ≥3:1 against the card.

`--chart-3..5` are not more categorical slots — they step the accent toward the
ink, so parts-of-a-whole (the dashboard donut) reads its order in the colour.
They are set on `.org-theme` in `globals.css` via `color-mix`, so they track
whichever accent is active.

**Adding a third categorical series re-opens the question** — pick the hue, then
re-run a palette validator against your accents in both themes before shipping.

## Status colour

Status is reserved and never borrows a series colour: a green series and a green
"good" badge on one screen are indistinguishable. Each status step clears 4.5:1
as *text* on both the card and page surfaces, so badges are legible, and each is
always paired with a word (and usually an icon) rather than carrying meaning by
hue alone.

One caveat worth knowing: a tenant whose accent is near a status hue — Atelier
Verde's green sits close to `--status-good` — depends on that word/icon pairing
to stay unambiguous. Keep labels on status; don't reduce them to colour dots.

## Fonts

Three font variables, wired in `app/layout.tsx` via `next/font`:

- `--font-display` — Fraunces. Headings (`h1`, `h2`, `.font-display`) and stat figures.
- `--font-sans` — Geist Sans. UI chrome and body.
- `--font-mono` — Geist Mono. Table numbers, IDs, code.

Fraunces is loaded as a **variable** font with its `opsz`, `SOFT` and `WONK` axes
exposed, and the base layer sets them (`opsz 60, SOFT 18, WONK 1` for headings;
`opsz 96` for figures). Those axes are most of the face's character — left at
their defaults it reads like any other serif.

Two type utilities carry the editorial voice, both defined in `globals.css`:

- `.eyebrow` — small letterspaced caps in the sans, for stat labels and section
  micro-headers.
- `.figure` — large Fraunces numerals with tabular figures, for stat values.

**Note when writing your own CSS:** `--font-display` is declared inside
`@theme inline`, which inlines the value into generated utilities and emits no
runtime custom property. Hand-written rules must reference `var(--font-fraunces)`
(the loader variable) — `var(--font-display)` silently falls back to the sans.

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
