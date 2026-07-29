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
  return [...(members[orgId] ?? [])];
}
