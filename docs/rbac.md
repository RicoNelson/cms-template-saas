# RBAC

The only "real" logic in the template lives in `lib/rbac.ts` — a pure,
tested (`lib/rbac.test.ts`) mapping from roles to typed permission strings.
Everything else is UI that reads it.

## Roles

| Role | Summary |
|---|---|
| `owner` | Everything, always. Cannot be edited in the roles matrix. |
| `admin` | Everything. |
| `manager` | All views + edit everywhere + `procurement.approve`, `accounting.approve`, `content.publish`. |
| `member` | All views + edit content/CRM/warehouse/procurement. No approvals, no settings management. |
| `viewer` | Views only. |

## Permissions

Typed union of strings like `content.edit`, `procurement.approve`,
`members.manage` — see `PERMISSIONS` in `lib/rbac.ts`. Naming convention:
`<module>.<action>`, where `*.view` gates navigation and `*.edit` /
`*.approve` / `*.manage` gate affordances.

## API

```ts
import { can, rolePermissions, ROLES, PERMISSIONS, type Role, type Permission } from "@/lib/rbac";

can("manager", "accounting.approve"); // true
rolePermissions("viewer");            // ["content.view", "crm.view", ...]
```

```tsx
// Hide (default) or disable children when the current demo role lacks the permission
<Can permission="content.edit"><Button>New post</Button></Can>
<Can permission="content.edit" mode="disable"><Button>Save</Button></Can>

// Read/set the current demo role (provided by RoleProvider in the org layout)
const { role, setRole } = useRole();
```

`<Can>` lives in `components/shared/can.tsx`; `useRole` in
`components/shared/role-context.tsx`. The "View as role" switcher in the user
menu just calls `setRole`, which is why gating updates live across the app.

## Screens that exercise it

- **Settings → Roles** — editable permissions matrix (state is local demo
  state; "Save" toasts).
- **Settings → Members** — inline role selects and remove actions, gated by
  `members.manage`.
- Every module header action, row action, and danger zone is wrapped in
  `<Can>`.

## Backing it with real auth

1. Replace `RoleProvider`'s `useState` with the signed-in user's role from
   your session (keep the same context shape so `<Can>`/`useRole` don't
   change).
2. Keep `can()` as the single source of truth — call it server-side too when
   you add real mutations; UI gating alone is not authorization.
3. If your product lets tenants customize role grants, persist a
   `Record<Role, Permission[]>` per org and swap `GRANTS` for a lookup.
