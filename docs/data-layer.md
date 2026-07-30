# Data layer

`lib/data/` is the template's entire "backend": one file per module
(`orgs.ts`, `dashboard.ts`, `content.ts`, `crm.ts`, `warehouse.ts`,
`procurement.ts`, `accounting.ts`), each exporting entity types and async
provider functions.

## The convention

Every provider:

- is `async` and resolves after a small artificial `delay()` (from
  `lib/data/core.ts`) so loading skeletons are visible;
- takes `orgId: string` as its **first parameter** — tenancy is exercised on
  every call;
- returns hand-authored, deterministic fixtures (no faker) so demos are
  stable and screenshots reproducible.

```ts
// lib/data/crm.ts (shape)
export type Contact = { id: string; name: string; email: string; /* … */ };

export async function getContacts(orgId: string): Promise<Contact[]> {
  await delay();
  return [...(contacts[orgId] ?? contacts.meridian)];
}
```

Server components call these directly; client components receive the result
as props and keep demo mutations (create/remove/reorder) in local state.

## Swapping in a real API

The recipe: **keep the signatures, replace the bodies.** Components never
import fixtures — only the functions — so nothing outside `lib/data/` changes.

Worked example, `getContacts` against a REST API:

```ts
// lib/data/crm.ts — after
export async function getContacts(orgId: string): Promise<Contact[]> {
  const res = await fetch(`${process.env.API_URL}/orgs/${orgId}/contacts`, {
    headers: { Authorization: `Bearer ${await getToken()}` },
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error(`contacts: ${res.status}`);
  return res.json();
}
```

Notes:

- Keep the return types. If your API's shape differs, map it here — the
  components stay untouched.
- Throwing on failure is enough: each module has an `error.tsx` boundary.
- Delete the `delay()` calls (or keep them in dev to preview skeletons).
- Detail functions follow the same pattern and return `undefined` for
  unknown ids — pages already translate that into `notFound()`.
- Demo mutations (toasts + local state) mark every spot where a real
  `POST`/`PATCH` belongs; search for `"(demo)"` to find them all.
