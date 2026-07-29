import { delay } from "./core";

export type Supplier = {
  id: string;
  name: string;
  contact: string;
  email: string;
  category: string;
  rating: 1 | 2 | 3 | 4 | 5;
  onTime: number; // %
  openOrders: number;
};

export type PoStatus = "draft" | "pending_approval" | "approved" | "shipped" | "received" | "cancelled";

export type PurchaseOrder = {
  id: string;
  number: string;
  supplier: string;
  status: PoStatus;
  total: number; // cents
  currency: string;
  created: string; // ISO date
  expected: string; // ISO date
  lines: { sku: string; description: string; qty: number; unitPrice: number }[];
  approvals: { step: string; by?: string; at?: string; state: "done" | "current" | "pending" }[];
};

type SupplierBase = Omit<Supplier, "openOrders">;
type PoBase = Omit<PurchaseOrder, "total" | "approvals"> & { requestedBy: string };

const STEP_LABELS = ["Requested", "Manager approval", "Finance approval", "Sent to supplier"] as const;

// ponytail: approval-step state is fully determined by PoStatus (no independent per-PO
// progress tracking needed for a demo). Cancelled always freezes right after the request
// step — a real system would record the actual step it was cancelled at.
const STEP_STATES: Record<PoStatus, ("done" | "current" | "pending")[]> = {
  draft: ["current", "pending", "pending", "pending"],
  pending_approval: ["done", "current", "pending", "pending"],
  approved: ["done", "done", "done", "current"],
  shipped: ["done", "done", "done", "done"],
  received: ["done", "done", "done", "done"],
  cancelled: ["done", "pending", "pending", "pending"],
};

function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const supplierBase: Record<string, SupplierBase[]> = {
  meridian: [
    { id: "s1", name: "Nordic Textiles Mill", contact: "Freya Lindberg", email: "freya@nordictextiles.no", category: "Textiles", rating: 5, onTime: 96 },
    { id: "s2", name: "Baltic Steelworks Mill", contact: "Marek Kowalski", email: "marek@balticsteel.pl", category: "Industrial Parts", rating: 4, onTime: 91 },
    { id: "s3", name: "Alpine Preserve Growers", contact: "Elin Berger", email: "elin@alpinepreserve.ch", category: "Food & Beverage", rating: 4, onTime: 88 },
    { id: "s4", name: "Cascade Electronics Factory", contact: "Wei Zhang", email: "wei@cascade-electronics.cn", category: "Electronics", rating: 5, onTime: 94 },
    { id: "s5", name: "Solberg Furniture Workshop", contact: "Anders Solberg", email: "anders@solbergfurniture.no", category: "Furniture & Home Goods", rating: 3, onTime: 78 },
    { id: "s6", name: "Pinecrest Pack & Supply", contact: "Dana Whitfield", email: "dana@pinecrestpack.com", category: "Pharma & Healthcare", rating: 5, onTime: 97 },
    { id: "s7", name: "Delta Automotive Parts Plant", contact: "Carlos Rueda", email: "carlos@deltaparts.mx", category: "Automotive Parts", rating: 4, onTime: 90 },
    { id: "s8", name: "Meadowlane Packaging Co.", contact: "Grace Ondo", email: "grace@meadowlanepkg.com", category: "Packaging", rating: 3, onTime: 82 },
  ],
  northwind: [
    { id: "n-s1", name: "Fastener Supply Co.", contact: "Marcus Reilly", email: "marcus@fastenersupply.com", category: "Fasteners", rating: 4, onTime: 93 },
    { id: "n-s2", name: "Rocky Mountain Hardware Forge", contact: "Dana Whitcomb", email: "dana@rmhardwareforge.com", category: "Hardware", rating: 3, onTime: 80 },
    { id: "n-s3", name: "Cascadia Lumber Mill", contact: "Kyle Bergstrom", email: "kyle@cascadialumber.com", category: "Building Materials", rating: 5, onTime: 95 },
    { id: "n-s4", name: "Drip Systems Supplier", contact: "Nora Alvarez", email: "nora@dripsystems.com", category: "Garden & Outdoor", rating: 4, onTime: 89 },
  ],
  atelier: [
    { id: "a-s1", name: "Rivoli Atelier", contact: "Camille Dupont", email: "camille@rivoliatelier.fr", category: "Apparel", rating: 5, onTime: 92 },
    { id: "a-s2", name: "Lumière Workshop", contact: "Étienne Marchand", email: "etienne@lumiereworkshop.fr", category: "Footwear", rating: 4, onTime: 87 },
    { id: "a-s3", name: "Nordvik Weavers Cooperative", contact: "Sanna Holm", email: "sanna@nordvikweavers.se", category: "Accessories", rating: 4, onTime: 90 },
    { id: "a-s4", name: "Horn Button Supplier", contact: "Marc Girard", email: "marc@hornbuttonsupply.fr", category: "Textiles & Trim", rating: 3, onTime: 81 },
  ],
};

const poBase: Record<string, PoBase[]> = {
  meridian: [
    {
      id: "o1", number: "PO-2038", supplier: "Nordic Textiles Mill", status: "draft", currency: "USD",
      created: "2026-07-28", expected: "2026-08-18", requestedBy: "Priya Raman",
      lines: [
        { sku: "MT-1001", description: "Merino Wool Bolt — Charcoal", qty: 40, unitPrice: 3800 },
        { sku: "MT-1032", description: "Organic Cotton Twill — Ivory", qty: 30, unitPrice: 3200 },
        { sku: "MT-1054", description: "Technical Linen Blend", qty: 25, unitPrice: 4400 },
      ],
    },
    {
      id: "o2", number: "PO-2039", supplier: "Baltic Steelworks Mill", status: "draft", currency: "USD",
      created: "2026-07-25", expected: "2026-08-15", requestedBy: "Jules Ferreira",
      lines: [
        { sku: "MT-2011", description: "Cold-Rolled Steel Coil", qty: 12, unitPrice: 12500 },
        { sku: "MT-2045", description: "Galvanized Steel Sheet 4x8", qty: 20, unitPrice: 8600 },
        { sku: "MT-2098", description: "Precision Bearing Set — 6205", qty: 60, unitPrice: 2100 },
        { sku: "MT-2112", description: "Anti-Vibration Mounts — Pack of 10", qty: 40, unitPrice: 1700 },
      ],
    },
    {
      id: "o3", number: "PO-2040", supplier: "Alpine Preserve Growers", status: "pending_approval", currency: "USD",
      created: "2026-07-20", expected: "2026-08-10", requestedBy: "Tomas Lindqvist",
      lines: [
        { sku: "MT-3021", description: "Alpine Preserve Jars — 12pk", qty: 300, unitPrice: 1800 },
        { sku: "MT-3067", description: "Cold Chain Yogurt Cups — Case", qty: 150, unitPrice: 2200 },
        { sku: "MT-3089", description: "Cold Press Juice Bottles — Case", qty: 120, unitPrice: 2600 },
        { sku: "MT-3105", description: "Cold Press Concentrate — Drum", qty: 40, unitPrice: 4100 },
      ],
    },
    {
      id: "o4", number: "PO-2041", supplier: "Cascade Electronics Factory", status: "pending_approval", currency: "USD",
      created: "2026-07-18", expected: "2026-08-08", requestedBy: "Imani Weber",
      lines: [
        { sku: "MT-4012", description: "Cascade DSP Audio Module", qty: 80, unitPrice: 5400 },
        { sku: "MT-4056", description: "Cascade Power Adapter 65W", qty: 200, unitPrice: 1600 },
        { sku: "MT-4078", description: "Cascade USB-C Cable 2m", qty: 300, unitPrice: 900 },
        { sku: "MT-4091", description: "Cascade Bluetooth Module", qty: 60, unitPrice: 3100 },
      ],
    },
    {
      id: "o5", number: "PO-2042", supplier: "Solberg Furniture Workshop", status: "approved", currency: "USD",
      created: "2026-07-10", expected: "2026-07-31", requestedBy: "Priya Raman",
      lines: [
        { sku: "MT-5014", description: "Solberg Oak Table Leg Set", qty: 40, unitPrice: 6200 },
        { sku: "MT-5033", description: "Solberg Upholstery Fabric — Sand", qty: 60, unitPrice: 2900 },
        { sku: "MT-5051", description: "Solberg Brass Drawer Pulls — Pack of 20", qty: 30, unitPrice: 1900 },
        { sku: "MT-5077", description: "Solberg Walnut Veneer Panel — 4x8", qty: 25, unitPrice: 3300 },
      ],
    },
    {
      id: "o6", number: "PO-2043", supplier: "Pinecrest Pack & Supply", status: "approved", currency: "USD",
      created: "2026-07-08", expected: "2026-07-29", requestedBy: "Jules Ferreira",
      lines: [
        { sku: "MT-6021", description: "Pinecrest Blister Pack Trays", qty: 400, unitPrice: 900 },
        { sku: "MT-6048", description: "Pinecrest Cold-Box Insulation", qty: 80, unitPrice: 3400 },
        { sku: "MT-6065", description: "Pinecrest Tamper-Evident Seals — Roll", qty: 150, unitPrice: 1200 },
        { sku: "MT-6089", description: "Pinecrest Foil Blister Lids — Roll", qty: 200, unitPrice: 700 },
      ],
    },
    {
      id: "o7", number: "PO-2044", supplier: "Nordic Textiles Mill", status: "shipped", currency: "USD",
      created: "2026-06-25", expected: "2026-07-16", requestedBy: "Tomas Lindqvist",
      lines: [
        { sku: "MT-1001", description: "Merino Wool Bolt — Charcoal", qty: 50, unitPrice: 3800 },
        { sku: "MT-1032", description: "Organic Cotton Twill — Ivory", qty: 45, unitPrice: 3200 },
        { sku: "MT-1054", description: "Technical Linen Blend", qty: 30, unitPrice: 4400 },
        { sku: "MT-1102", description: "Waxed Canvas Roll — Olive", qty: 20, unitPrice: 5100 },
        { sku: "MT-1145", description: "Recycled Poly Fleece — Slate", qty: 60, unitPrice: 2700 },
        { sku: "MT-1189", description: "Silk-Cotton Voile — Blush", qty: 25, unitPrice: 3900 },
      ],
    },
    {
      id: "o8", number: "PO-2045", supplier: "Delta Automotive Parts Plant", status: "shipped", currency: "USD",
      created: "2026-06-20", expected: "2026-07-11", requestedBy: "Imani Weber",
      lines: [
        { sku: "MT-7019", description: "Delta Brake Caliper — Front", qty: 40, unitPrice: 7800 },
        { sku: "MT-7033", description: "Delta Brake Pad Set — Ceramic", qty: 60, unitPrice: 3600 },
        { sku: "MT-7051", description: "Delta Rotor Disc — Vented", qty: 30, unitPrice: 5200 },
        { sku: "MT-7068", description: "Delta Wheel Bearing Hub", qty: 25, unitPrice: 4900 },
      ],
    },
    {
      id: "o9", number: "PO-2046", supplier: "Baltic Steelworks Mill", status: "received", currency: "USD",
      created: "2026-06-01", expected: "2026-06-22", requestedBy: "Priya Raman",
      lines: [
        { sku: "MT-2011", description: "Cold-Rolled Steel Coil", qty: 10, unitPrice: 12500 },
        { sku: "MT-2045", description: "Galvanized Steel Sheet 4x8", qty: 15, unitPrice: 8600 },
        { sku: "MT-2098", description: "Precision Bearing Set — 6205", qty: 80, unitPrice: 2100 },
        { sku: "MT-2112", description: "Anti-Vibration Mounts — Pack of 10", qty: 50, unitPrice: 1700 },
        { sku: "MT-2134", description: "Hex Socket Cap Screws — M8 (Box 100)", qty: 70, unitPrice: 1100 },
      ],
    },
    {
      id: "o10", number: "PO-2047", supplier: "Meadowlane Packaging Co.", status: "cancelled", currency: "USD",
      created: "2026-06-15", expected: "2026-07-06", requestedBy: "Tomas Lindqvist",
      lines: [
        { sku: "MT-8011", description: "Corrugated Shipping Cartons — Case", qty: 100, unitPrice: 2200 },
        { sku: "MT-8032", description: "Stretch Wrap Film — 1500ft", qty: 60, unitPrice: 1800 },
        { sku: "MT-8054", description: "Pallet Corner Guards — Pack of 200", qty: 40, unitPrice: 1500 },
        { sku: "MT-8077", description: "Poly Mailers — Case of 500", qty: 90, unitPrice: 800 },
      ],
    },
  ],
  northwind: [
    {
      id: "n-o1", number: "PO-2038", supplier: "Fastener Supply Co.", status: "draft", currency: "USD",
      created: "2026-07-22", expected: "2026-08-12", requestedBy: "Owen Gallagher",
      lines: [
        { sku: "NS-1010", description: "Titanium Deck Screws — 3in (5lb)", qty: 80, unitPrice: 1200 },
        { sku: "NS-1044", description: "Structural Lag Bolts — 1/2in", qty: 50, unitPrice: 1800 },
        { sku: "NS-1077", description: "Zinc Washers — 1/2in (Box 100)", qty: 120, unitPrice: 600 },
      ],
    },
    {
      id: "n-o2", number: "PO-2039", supplier: "Rocky Mountain Hardware Forge", status: "pending_approval", currency: "USD",
      created: "2026-07-15", expected: "2026-08-05", requestedBy: "Hana Sato",
      lines: [
        { sku: "NS-2015", description: "Galvanized Chain Link 50ft", qty: 25, unitPrice: 4500 },
        { sku: "NS-2077", description: "Heavy-Duty Door Hinges — Brass", qty: 90, unitPrice: 900 },
        { sku: "NS-2091", description: "Stainless Deck Screws — 2.5in (5lb)", qty: 60, unitPrice: 1500 },
      ],
    },
    {
      id: "n-o3", number: "PO-2040", supplier: "Cascadia Lumber Mill", status: "approved", currency: "USD",
      created: "2026-07-05", expected: "2026-07-26", requestedBy: "Owen Gallagher",
      lines: [
        { sku: "NS-3021", description: "Pressure-Treated Lumber 2x4x8", qty: 400, unitPrice: 650 },
        { sku: "NS-3055", description: "Portland Cement — 94lb Bag", qty: 100, unitPrice: 1400 },
        { sku: "NS-3078", description: "Rebar #4 — 20ft", qty: 150, unitPrice: 1100 },
      ],
    },
    {
      id: "n-o4", number: "PO-2041", supplier: "Drip Systems Supplier", status: "shipped", currency: "USD",
      created: "2026-06-18", expected: "2026-07-09", requestedBy: "Hana Sato",
      lines: [
        { sku: "NS-4012", description: "Cedar Raised Garden Bed Kit", qty: 20, unitPrice: 8900 },
        { sku: "NS-4038", description: "All-Season Drip Irrigation Kit", qty: 45, unitPrice: 3200 },
        { sku: "NS-4055", description: "Raised Bed Soil Mix — 2cu ft", qty: 80, unitPrice: 1800 },
      ],
    },
    {
      id: "n-o5", number: "PO-2042", supplier: "Fastener Supply Co.", status: "received", currency: "USD",
      created: "2026-06-02", expected: "2026-06-23", requestedBy: "Owen Gallagher",
      lines: [
        { sku: "NS-1010", description: "Titanium Deck Screws — 3in (5lb)", qty: 100, unitPrice: 1200 },
        { sku: "NS-1044", description: "Structural Lag Bolts — 1/2in", qty: 60, unitPrice: 1800 },
        { sku: "NS-1077", description: "Zinc Washers — 1/2in (Box 100)", qty: 150, unitPrice: 600 },
      ],
    },
  ],
  atelier: [
    {
      id: "a-o1", number: "PO-2038", supplier: "Rivoli Atelier", status: "pending_approval", currency: "USD",
      created: "2026-07-20", expected: "2026-08-10", requestedBy: "Lucia Moreau",
      lines: [
        { sku: "AV-1005", description: "Rivoli Silk Blouse — Ecru (dz)", qty: 15, unitPrice: 8600 },
        { sku: "AV-1028", description: "Rivoli Wool Coat — Noir (dz)", qty: 6, unitPrice: 24500 },
        { sku: "AV-1041", description: "Rivoli Cotton Shirt — White (dz)", qty: 20, unitPrice: 6200 },
      ],
    },
    {
      id: "a-o2", number: "PO-2039", supplier: "Lumière Workshop", status: "approved", currency: "USD",
      created: "2026-07-10", expected: "2026-07-31", requestedBy: "Rio Castellan",
      lines: [
        { sku: "AV-2011", description: "Lumière Leather Sandal — Cognac (dz)", qty: 12, unitPrice: 11200 },
        { sku: "AV-2046", description: "Lumière Suede Ankle Boot (dz)", qty: 8, unitPrice: 15800 },
        { sku: "AV-2058", description: "Lumière Canvas Espadrille (dz)", qty: 18, unitPrice: 7400 },
      ],
    },
    {
      id: "a-o3", number: "PO-2040", supplier: "Nordvik Weavers Cooperative", status: "shipped", currency: "USD",
      created: "2026-06-28", expected: "2026-07-19", requestedBy: "Lucia Moreau",
      lines: [
        { sku: "AV-3010", description: "Nordvik Linen Scarf — Forest (dz)", qty: 25, unitPrice: 3400 },
        { sku: "AV-3033", description: "Nordvik Woven Belt — Tan (dz)", qty: 30, unitPrice: 2800 },
        { sku: "AV-3047", description: "Nordvik Knit Beanie — Charcoal (dz)", qty: 40, unitPrice: 2100 },
      ],
    },
    {
      id: "a-o4", number: "PO-2041", supplier: "Horn Button Supplier", status: "received", currency: "USD",
      created: "2026-06-05", expected: "2026-06-26", requestedBy: "Rio Castellan",
      lines: [
        { sku: "AV-4008", description: "Rue Faubourg Linen Yardage — Bolt", qty: 20, unitPrice: 4600 },
        { sku: "AV-4021", description: "Rue Faubourg Horn Buttons — Gross", qty: 60, unitPrice: 900 },
        { sku: "AV-4035", description: "Rue Faubourg Silk Lining — Bolt", qty: 15, unitPrice: 3900 },
      ],
    },
    {
      id: "a-o5", number: "PO-2042", supplier: "Rivoli Atelier", status: "cancelled", currency: "USD",
      created: "2026-06-12", expected: "2026-07-03", requestedBy: "Lucia Moreau",
      lines: [
        { sku: "AV-1005", description: "Rivoli Silk Blouse — Ecru (dz)", qty: 10, unitPrice: 8600 },
        { sku: "AV-1028", description: "Rivoli Wool Coat — Noir (dz)", qty: 4, unitPrice: 24500 },
        { sku: "AV-1041", description: "Rivoli Cotton Shirt — White (dz)", qty: 15, unitPrice: 6200 },
      ],
    },
  ],
};

const APPROVERS: Record<string, { manager: string; finance: string }> = {
  meridian: { manager: "Tomas Lindqvist", finance: "Imani Weber" },
  northwind: { manager: "Hana Sato", finance: "Rio Castellan" },
  atelier: { manager: "Lucia Moreau", finance: "Rio Castellan" },
};

function subtotalFor(lines: PoBase["lines"]): number {
  return lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
}

function approvalsFor(orgId: string, po: PoBase): PurchaseOrder["approvals"] {
  const { manager, finance } = APPROVERS[orgId] ?? APPROVERS.meridian;
  const by = [po.requestedBy, manager, finance, "Procurement"];
  const at = [po.created, addDays(po.created, 2), addDays(po.created, 4), addDays(po.created, 6)];
  const states = STEP_STATES[po.status];
  return STEP_LABELS.map((step, i) => ({
    step,
    state: states[i],
    ...(states[i] === "done" ? { by: by[i], at: at[i] } : {}),
  }));
}

function posFor(orgId: string): PurchaseOrder[] {
  const bases = poBase[orgId] ?? poBase.meridian;
  return bases.map(({ requestedBy, ...base }) => ({
    ...base,
    total: Math.round(subtotalFor(base.lines) * 1.1),
    approvals: approvalsFor(orgId, { ...base, requestedBy }),
  }));
}

function suppliersFor(orgId: string): Supplier[] {
  const bases = supplierBase[orgId] ?? supplierBase.meridian;
  const orders = poBase[orgId] ?? poBase.meridian;
  return bases.map((s) => ({
    ...s,
    openOrders: orders.filter((o) => o.supplier === s.name && o.status !== "received" && o.status !== "cancelled").length,
  }));
}

export async function getSuppliers(orgId: string): Promise<Supplier[]> {
  await delay();
  return suppliersFor(orgId);
}

export async function getOrders(orgId: string): Promise<PurchaseOrder[]> {
  await delay();
  return posFor(orgId);
}

export async function getOrder(orgId: string, id: string): Promise<PurchaseOrder | undefined> {
  await delay();
  return posFor(orgId).find((o) => o.id === id);
}
