import { delay } from "./core";

export type Dashboard = {
  stats: { label: string; value: string; delta: { value: string; up: boolean } }[];
  revenue: { month: string; revenue: number; expenses: number }[];
  revenueBySegment: { name: string; value: number }[];
  activity: { id: string; title: string; description: string; timestamp: string }[];
};

const dashboards: Record<string, Dashboard> = {
  meridian: {
    stats: [
      { label: "Revenue (MTD)", value: "$128,430", delta: { value: "12.4% vs last month", up: true } },
      { label: "Open deals", value: "23", delta: { value: "4 added this week", up: true } },
      { label: "Pending POs", value: "7", delta: { value: "2 awaiting approval", up: false } },
      { label: "Low stock SKUs", value: "12", delta: { value: "3 critical", up: false } },
    ],
    revenue: [
      { month: "Feb", revenue: 84200, expenses: 61300 },
      { month: "Mar", revenue: 91800, expenses: 64100 },
      { month: "Apr", revenue: 99500, expenses: 70250 },
      { month: "May", revenue: 107300, expenses: 68900 },
      { month: "Jun", revenue: 118900, expenses: 74600 },
      { month: "Jul", revenue: 128430, expenses: 79200 },
    ],
    revenueBySegment: [
      { name: "Wholesale", value: 54 },
      { name: "Direct", value: 28 },
      { name: "Marketplace", value: 12 },
      { name: "Services", value: 6 },
    ],
    activity: [
      { id: "a1", title: "PO-2041 approved", description: "Tomas Lindqvist approved Nordic Textiles order", timestamp: "2026-07-28T14:32:00Z" },
      { id: "a2", title: "Invoice INV-1187 paid", description: "$8,420 from Harbor & Lane", timestamp: "2026-07-28T09:10:00Z" },
      { id: "a3", title: "Deal moved to Negotiation", description: "Beacon Retail annual contract", timestamp: "2026-07-27T16:45:00Z" },
      { id: "a4", title: "Stock alert", description: "SKU MT-1102 below reorder point", timestamp: "2026-07-27T08:05:00Z" },
      { id: "a5", title: "Post published", description: "Summer logistics update", timestamp: "2026-07-26T11:20:00Z" },
    ],
  },
  northwind: {
    stats: [
      { label: "Revenue (MTD)", value: "$76,850", delta: { value: "8.1% vs last month", up: true } },
      { label: "Open deals", value: "14", delta: { value: "1 added this week", up: true } },
      { label: "Pending POs", value: "19", delta: { value: "6 awaiting approval", up: false } },
      { label: "Low stock SKUs", value: "31", delta: { value: "9 critical", up: false } },
    ],
    revenue: [
      { month: "Feb", revenue: 52100, expenses: 41200 },
      { month: "Mar", revenue: 55400, expenses: 42800 },
      { month: "Apr", revenue: 58900, expenses: 44100 },
      { month: "May", revenue: 63200, expenses: 46700 },
      { month: "Jun", revenue: 69700, expenses: 49300 },
      { month: "Jul", revenue: 76850, expenses: 52400 },
    ],
    revenueBySegment: [
      { name: "Wholesale", value: 61 },
      { name: "Distribution", value: 22 },
      { name: "Retail", value: 11 },
      { name: "Freight", value: 6 },
    ],
    activity: [
      { id: "a1", title: "PO-3092 approved", description: "Hana Sato approved Cascade Freight order", timestamp: "2026-07-28T15:10:00Z" },
      { id: "a2", title: "Invoice INV-2214 paid", description: "$14,300 from Ridgeline Distributors", timestamp: "2026-07-28T10:22:00Z" },
      { id: "a3", title: "Deal moved to Proposal", description: "Northgate Hardware bulk order", timestamp: "2026-07-27T13:05:00Z" },
      { id: "a4", title: "Stock alert", description: "SKU NW-2207 below reorder point", timestamp: "2026-07-26T09:40:00Z" },
      { id: "a5", title: "Shipment delayed", description: "Freight lane to Denver held at customs", timestamp: "2026-07-25T17:15:00Z" },
    ],
  },
  atelier: {
    stats: [
      { label: "Revenue (MTD)", value: "$18,240", delta: { value: "5.6% vs last month", up: true } },
      { label: "Open deals", value: "6", delta: { value: "2 added this week", up: true } },
      { label: "Pending POs", value: "3", delta: { value: "1 awaiting approval", up: false } },
      { label: "Low stock SKUs", value: "4", delta: { value: "1 critical", up: false } },
    ],
    revenue: [
      { month: "Feb", revenue: 11200, expenses: 8100 },
      { month: "Mar", revenue: 12400, expenses: 8700 },
      { month: "Apr", revenue: 13800, expenses: 9200 },
      { month: "May", revenue: 15100, expenses: 9800 },
      { month: "Jun", revenue: 16900, expenses: 10400 },
      { month: "Jul", revenue: 18240, expenses: 11100 },
    ],
    revenueBySegment: [
      { name: "Studio services", value: 45 },
      { name: "Product line", value: 33 },
      { name: "Commissions", value: 15 },
      { name: "Wholesale", value: 7 },
    ],
    activity: [
      { id: "a1", title: "Invoice INV-0142 paid", description: "$3,600 from Willow & Sage Home", timestamp: "2026-07-28T13:50:00Z" },
      { id: "a2", title: "Deal moved to Won", description: "Maison Rivoli capsule collection", timestamp: "2026-07-28T08:30:00Z" },
      { id: "a3", title: "PO-0087 approved", description: "Lucia Moreau approved linen supplier order", timestamp: "2026-07-27T15:20:00Z" },
      { id: "a4", title: "Stock alert", description: "SKU AV-0044 below reorder point", timestamp: "2026-07-26T10:05:00Z" },
      { id: "a5", title: "Post published", description: "Autumn studio journal entry", timestamp: "2026-07-25T09:15:00Z" },
    ],
  },
};

export async function getDashboard(orgId: string): Promise<Dashboard> {
  await delay();
  return dashboards[orgId] ?? dashboards.meridian;
}
