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
