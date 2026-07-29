import { delay } from "./core";

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  location: string;
  stock: number;
  reorderPoint: number;
  capacity: number;
  unitCost: number; // cents
  status: "in_stock" | "low" | "out";
};

export type Location = {
  id: string;
  name: string;
  type: "warehouse" | "store" | "transit";
  address: string;
  skus: number;
  utilization: number; // 0-100
};

export type Movement = {
  id: string;
  sku: string;
  product: string;
  kind: "inbound" | "outbound" | "transfer" | "adjustment";
  qty: number; // signed
  from: string;
  to: string;
  at: string; // ISO datetime
  by: string;
};

type ProductBase = Omit<Product, "status">;
type LocationBase = Omit<Location, "skus" | "utilization">;

const locationBase: Record<string, LocationBase[]> = {
  meridian: [
    { id: "loc-rot", name: "Rotterdam Distribution Center", type: "warehouse", address: "Waalhaven Oz 15, Rotterdam, Netherlands" },
    { id: "loc-antw", name: "Antwerp Cross-Dock", type: "transit", address: "Noorderlaan 108, Antwerp, Belgium" },
    { id: "loc-oslo", name: "Oslo Regional Hub", type: "warehouse", address: "Alnabruveien 12, Oslo, Norway" },
    { id: "loc-hh", name: "Hamburg Showroom", type: "store", address: "Speicherstadt 22, Hamburg, Germany" },
  ],
  northwind: [
    { id: "n-loc-den", name: "Denver Distribution Center", type: "warehouse", address: "4500 Steele St, Denver, CO" },
    { id: "n-loc-slc", name: "Salt Lake City Storefront", type: "store", address: "220 S State St, Salt Lake City, UT" },
  ],
  atelier: [
    { id: "a-loc-par", name: "Paris Atelier Warehouse", type: "warehouse", address: "12 Rue de la Roquette, Paris, France" },
    { id: "a-loc-lyon", name: "Lyon Boutique", type: "store", address: "8 Rue de la République, Lyon, France" },
  ],
};

const productBase: Record<string, ProductBase[]> = {
  meridian: [
    { id: "p1", sku: "MT-1001", name: "Merino Wool Bolt — Charcoal", category: "Textiles", location: "Rotterdam Distribution Center", stock: 420, reorderPoint: 120, capacity: 600, unitCost: 3800 },
    { id: "p2", sku: "MT-1032", name: "Organic Cotton Twill — Ivory", category: "Textiles", location: "Rotterdam Distribution Center", stock: 260, reorderPoint: 80, capacity: 500, unitCost: 3200 },
    { id: "p3", sku: "MT-1054", name: "Technical Linen Blend", category: "Textiles", location: "Antwerp Cross-Dock", stock: 90, reorderPoint: 100, capacity: 400, unitCost: 4400 },
    { id: "p4", sku: "MT-1102", name: "Waxed Canvas Roll — Olive", category: "Textiles", location: "Oslo Regional Hub", stock: 45, reorderPoint: 150, capacity: 500, unitCost: 5100 },
    { id: "p5", sku: "MT-2011", name: "Cold-Rolled Steel Coil", category: "Industrial Parts", location: "Rotterdam Distribution Center", stock: 780, reorderPoint: 200, capacity: 1200, unitCost: 12500 },
    { id: "p6", sku: "MT-2045", name: "Galvanized Steel Sheet 4x8", category: "Industrial Parts", location: "Rotterdam Distribution Center", stock: 310, reorderPoint: 150, capacity: 800, unitCost: 8600 },
    { id: "p7", sku: "MT-2098", name: "Precision Bearing Set — 6205", category: "Industrial Parts", location: "Antwerp Cross-Dock", stock: 0, reorderPoint: 60, capacity: 300, unitCost: 2100 },
    { id: "p8", sku: "MT-3021", name: "Alpine Preserve Jars — 12pk", category: "Food & Beverage", location: "Rotterdam Distribution Center", stock: 540, reorderPoint: 150, capacity: 900, unitCost: 1800 },
    { id: "p9", sku: "MT-3067", name: "Cold Chain Yogurt Cups — Case", category: "Food & Beverage", location: "Antwerp Cross-Dock", stock: 180, reorderPoint: 200, capacity: 700, unitCost: 2200 },
    { id: "p10", sku: "MT-4012", name: "Cascade DSP Audio Module", category: "Electronics", location: "Oslo Regional Hub", stock: 620, reorderPoint: 150, capacity: 900, unitCost: 5400 },
    { id: "p11", sku: "MT-4056", name: "Cascade Power Adapter 65W", category: "Electronics", location: "Oslo Regional Hub", stock: 940, reorderPoint: 200, capacity: 1200, unitCost: 1600 },
    { id: "p12", sku: "MT-5014", name: "Solberg Oak Table Leg Set", category: "Furniture & Home Goods", location: "Hamburg Showroom", stock: 65, reorderPoint: 40, capacity: 150, unitCost: 6200 },
    { id: "p13", sku: "MT-5033", name: "Solberg Upholstery Fabric — Sand", category: "Furniture & Home Goods", location: "Hamburg Showroom", stock: 140, reorderPoint: 50, capacity: 300, unitCost: 2900 },
    { id: "p14", sku: "MT-6021", name: "Pinecrest Blister Pack Trays", category: "Pharma & Healthcare", location: "Rotterdam Distribution Center", stock: 380, reorderPoint: 120, capacity: 600, unitCost: 900 },
    { id: "p15", sku: "MT-6048", name: "Pinecrest Cold-Box Insulation", category: "Pharma & Healthcare", location: "Antwerp Cross-Dock", stock: 210, reorderPoint: 80, capacity: 500, unitCost: 3400 },
    { id: "p16", sku: "MT-7019", name: "Delta Brake Caliper — Front", category: "Automotive Parts", location: "Oslo Regional Hub", stock: 305, reorderPoint: 100, capacity: 600, unitCost: 7800 },
  ],
  northwind: [
    { id: "n1", sku: "NS-1010", name: "Titanium Deck Screws — 3in (5lb)", category: "Fasteners", location: "Denver Distribution Center", stock: 640, reorderPoint: 150, capacity: 1000, unitCost: 1200 },
    { id: "n2", sku: "NS-1044", name: "Structural Lag Bolts — 1/2in", category: "Fasteners", location: "Denver Distribution Center", stock: 90, reorderPoint: 100, capacity: 400, unitCost: 1800 },
    { id: "n3", sku: "NS-2015", name: "Galvanized Chain Link 50ft", category: "Hardware", location: "Denver Distribution Center", stock: 220, reorderPoint: 60, capacity: 400, unitCost: 4500 },
    { id: "n4", sku: "NS-2077", name: "Heavy-Duty Door Hinges — Brass", category: "Hardware", location: "Salt Lake City Storefront", stock: 0, reorderPoint: 40, capacity: 200, unitCost: 900 },
    { id: "n5", sku: "NS-3021", name: "Pressure-Treated Lumber 2x4x8", category: "Building Materials", location: "Denver Distribution Center", stock: 480, reorderPoint: 150, capacity: 900, unitCost: 650 },
    { id: "n6", sku: "NS-3055", name: "Portland Cement — 94lb Bag", category: "Building Materials", location: "Denver Distribution Center", stock: 95, reorderPoint: 120, capacity: 500, unitCost: 1400 },
    { id: "n7", sku: "NS-4012", name: "Cedar Raised Garden Bed Kit", category: "Garden & Outdoor", location: "Salt Lake City Storefront", stock: 55, reorderPoint: 20, capacity: 150, unitCost: 8900 },
    { id: "n8", sku: "NS-4038", name: "All-Season Drip Irrigation Kit", category: "Garden & Outdoor", location: "Salt Lake City Storefront", stock: 175, reorderPoint: 50, capacity: 300, unitCost: 3200 },
  ],
  atelier: [
    { id: "a1", sku: "AV-1005", name: "Rivoli Silk Blouse — Ecru (dz)", category: "Apparel", location: "Paris Atelier Warehouse", stock: 96, reorderPoint: 24, capacity: 180, unitCost: 8600 },
    { id: "a2", sku: "AV-1028", name: "Rivoli Wool Coat — Noir (dz)", category: "Apparel", location: "Paris Atelier Warehouse", stock: 18, reorderPoint: 20, capacity: 96, unitCost: 24500 },
    { id: "a3", sku: "AV-2011", name: "Lumière Leather Sandal — Cognac (dz)", category: "Footwear", location: "Lyon Boutique", stock: 40, reorderPoint: 15, capacity: 120, unitCost: 11200 },
    { id: "a4", sku: "AV-2046", name: "Lumière Suede Ankle Boot (dz)", category: "Footwear", location: "Lyon Boutique", stock: 0, reorderPoint: 12, capacity: 100, unitCost: 15800 },
    { id: "a5", sku: "AV-3010", name: "Nordvik Linen Scarf — Forest (dz)", category: "Accessories", location: "Paris Atelier Warehouse", stock: 150, reorderPoint: 40, capacity: 300, unitCost: 3400 },
    { id: "a6", sku: "AV-3033", name: "Nordvik Woven Belt — Tan (dz)", category: "Accessories", location: "Paris Atelier Warehouse", stock: 30, reorderPoint: 35, capacity: 200, unitCost: 2800 },
    { id: "a7", sku: "AV-4008", name: "Rue Faubourg Linen Yardage — Bolt", category: "Textiles & Trim", location: "Lyon Boutique", stock: 60, reorderPoint: 20, capacity: 150, unitCost: 4600 },
    { id: "a8", sku: "AV-4021", name: "Rue Faubourg Horn Buttons — Gross", category: "Textiles & Trim", location: "Paris Atelier Warehouse", stock: 210, reorderPoint: 50, capacity: 400, unitCost: 900 },
  ],
};

const movementsData: Record<string, Movement[]> = {
  meridian: [
    { id: "m1", sku: "MT-1001", product: "Merino Wool Bolt — Charcoal", kind: "inbound", qty: 200, from: "Nordic Textiles Mill", to: "Rotterdam Distribution Center", at: "2026-07-29T09:15:00Z", by: "Rio Castellan" },
    { id: "m2", sku: "MT-2098", product: "Precision Bearing Set — 6205", kind: "outbound", qty: -60, from: "Antwerp Cross-Dock", to: "Baltic Steelworks", at: "2026-07-29T07:40:00Z", by: "Imani Weber" },
    { id: "m3", sku: "MT-1102", product: "Waxed Canvas Roll — Olive", kind: "adjustment", qty: -15, from: "Cycle count", to: "Oslo Regional Hub", at: "2026-07-28T16:05:00Z", by: "Tomas Lindqvist" },
    { id: "m4", sku: "MT-3067", product: "Cold Chain Yogurt Cups — Case", kind: "transfer", qty: 120, from: "Rotterdam Distribution Center", to: "Antwerp Cross-Dock", at: "2026-07-28T11:20:00Z", by: "Priya Raman" },
    { id: "m5", sku: "MT-4056", product: "Cascade Power Adapter 65W", kind: "inbound", qty: 300, from: "Cascade Electronics Factory", to: "Oslo Regional Hub", at: "2026-07-27T14:50:00Z", by: "Jules Ferreira" },
    { id: "m6", sku: "MT-2011", product: "Cold-Rolled Steel Coil", kind: "outbound", qty: -180, from: "Rotterdam Distribution Center", to: "Baltic Steelworks", at: "2026-07-27T08:30:00Z", by: "Imani Weber" },
    { id: "m7", sku: "MT-5014", product: "Solberg Oak Table Leg Set", kind: "inbound", qty: 40, from: "Solberg Furniture Workshop", to: "Hamburg Showroom", at: "2026-07-26T13:10:00Z", by: "Rio Castellan" },
    { id: "m8", sku: "MT-6021", product: "Pinecrest Blister Pack Trays", kind: "outbound", qty: -90, from: "Rotterdam Distribution Center", to: "Pinecrest Pharmaceuticals", at: "2026-07-25T10:05:00Z", by: "Priya Raman" },
    { id: "m9", sku: "MT-1054", product: "Technical Linen Blend", kind: "adjustment", qty: -25, from: "Cycle count", to: "Antwerp Cross-Dock", at: "2026-07-24T09:45:00Z", by: "Tomas Lindqvist" },
    { id: "m10", sku: "MT-7019", product: "Delta Brake Caliper — Front", kind: "inbound", qty: 150, from: "Delta Automotive Parts Plant", to: "Oslo Regional Hub", at: "2026-07-23T15:30:00Z", by: "Jules Ferreira" },
    { id: "m11", sku: "MT-3021", product: "Alpine Preserve Jars — 12pk", kind: "outbound", qty: -220, from: "Rotterdam Distribution Center", to: "Alpine Foods Group", at: "2026-07-22T12:00:00Z", by: "Rio Castellan" },
    { id: "m12", sku: "MT-4012", product: "Cascade DSP Audio Module", kind: "transfer", qty: 80, from: "Antwerp Cross-Dock", to: "Oslo Regional Hub", at: "2026-07-21T09:20:00Z", by: "Imani Weber" },
    { id: "m13", sku: "MT-2045", product: "Galvanized Steel Sheet 4x8", kind: "inbound", qty: 160, from: "Baltic Steelworks Mill", to: "Rotterdam Distribution Center", at: "2026-07-19T08:00:00Z", by: "Priya Raman" },
    { id: "m14", sku: "MT-6048", product: "Pinecrest Cold-Box Insulation", kind: "outbound", qty: -70, from: "Antwerp Cross-Dock", to: "Pinecrest Pharmaceuticals", at: "2026-07-18T14:40:00Z", by: "Tomas Lindqvist" },
    { id: "m15", sku: "MT-5033", product: "Solberg Upholstery Fabric — Sand", kind: "inbound", qty: 60, from: "Solberg Furniture Workshop", to: "Hamburg Showroom", at: "2026-07-16T11:10:00Z", by: "Rio Castellan" },
    { id: "m16", sku: "MT-1032", product: "Organic Cotton Twill — Ivory", kind: "adjustment", qty: 40, from: "Cycle count", to: "Rotterdam Distribution Center", at: "2026-07-14T10:00:00Z", by: "Jules Ferreira" },
    { id: "m17", sku: "MT-2098", product: "Precision Bearing Set — 6205", kind: "outbound", qty: -45, from: "Antwerp Cross-Dock", to: "Baltic Steelworks", at: "2026-07-10T09:30:00Z", by: "Imani Weber" },
    { id: "m18", sku: "MT-4056", product: "Cascade Power Adapter 65W", kind: "transfer", qty: 200, from: "Oslo Regional Hub", to: "Rotterdam Distribution Center", at: "2026-07-05T13:15:00Z", by: "Jules Ferreira" },
  ],
  northwind: [
    { id: "nm1", sku: "NS-1010", product: "Titanium Deck Screws — 3in (5lb)", kind: "inbound", qty: 200, from: "Fastener Supply Co.", to: "Denver Distribution Center", at: "2026-07-28T09:00:00Z", by: "Hana Sato" },
    { id: "nm2", sku: "NS-1044", product: "Structural Lag Bolts — 1/2in", kind: "adjustment", qty: -20, from: "Cycle count", to: "Denver Distribution Center", at: "2026-07-27T15:20:00Z", by: "Owen Gallagher" },
    { id: "nm3", sku: "NS-2077", product: "Heavy-Duty Door Hinges — Brass", kind: "outbound", qty: -35, from: "Salt Lake City Storefront", to: "Northgate Hardware", at: "2026-07-26T11:05:00Z", by: "Hana Sato" },
    { id: "nm4", sku: "NS-3021", product: "Pressure-Treated Lumber 2x4x8", kind: "inbound", qty: 300, from: "Cascadia Lumber Mill", to: "Denver Distribution Center", at: "2026-07-24T08:45:00Z", by: "Owen Gallagher" },
    { id: "nm5", sku: "NS-2015", product: "Galvanized Chain Link 50ft", kind: "outbound", qty: -110, from: "Denver Distribution Center", to: "Ridgeline Distributors", at: "2026-07-22T13:30:00Z", by: "Rio Castellan" },
    { id: "nm6", sku: "NS-4012", product: "Cedar Raised Garden Bed Kit", kind: "transfer", qty: 25, from: "Denver Distribution Center", to: "Salt Lake City Storefront", at: "2026-07-20T10:15:00Z", by: "Hana Sato" },
    { id: "nm7", sku: "NS-3055", product: "Portland Cement — 94lb Bag", kind: "adjustment", qty: -30, from: "Cycle count", to: "Denver Distribution Center", at: "2026-07-17T09:40:00Z", by: "Owen Gallagher" },
    { id: "nm8", sku: "NS-4038", product: "All-Season Drip Irrigation Kit", kind: "inbound", qty: 90, from: "Drip Systems Supplier", to: "Salt Lake City Storefront", at: "2026-07-14T12:00:00Z", by: "Hana Sato" },
    { id: "nm9", sku: "NS-1044", product: "Structural Lag Bolts — 1/2in", kind: "outbound", qty: -40, from: "Denver Distribution Center", to: "Summit Builders Supply", at: "2026-07-08T16:20:00Z", by: "Rio Castellan" },
  ],
  atelier: [
    { id: "am1", sku: "AV-1005", product: "Rivoli Silk Blouse — Ecru (dz)", kind: "inbound", qty: 48, from: "Rivoli Atelier", to: "Paris Atelier Warehouse", at: "2026-07-29T10:00:00Z", by: "Lucia Moreau" },
    { id: "am2", sku: "AV-1028", product: "Rivoli Wool Coat — Noir (dz)", kind: "adjustment", qty: -6, from: "Cycle count", to: "Paris Atelier Warehouse", at: "2026-07-27T14:10:00Z", by: "Lucia Moreau" },
    { id: "am3", sku: "AV-2046", product: "Lumière Suede Ankle Boot (dz)", kind: "outbound", qty: -12, from: "Lyon Boutique", to: "Lumière Boutique", at: "2026-07-25T11:30:00Z", by: "Rio Castellan" },
    { id: "am4", sku: "AV-3033", product: "Nordvik Woven Belt — Tan (dz)", kind: "adjustment", qty: -10, from: "Cycle count", to: "Paris Atelier Warehouse", at: "2026-07-23T09:50:00Z", by: "Lucia Moreau" },
    { id: "am5", sku: "AV-2011", product: "Lumière Leather Sandal — Cognac (dz)", kind: "inbound", qty: 20, from: "Lumière Workshop", to: "Lyon Boutique", at: "2026-07-21T13:20:00Z", by: "Rio Castellan" },
    { id: "am6", sku: "AV-4008", product: "Rue Faubourg Linen Yardage — Bolt", kind: "transfer", qty: 15, from: "Paris Atelier Warehouse", to: "Lyon Boutique", at: "2026-07-19T08:40:00Z", by: "Lucia Moreau" },
    { id: "am7", sku: "AV-3010", product: "Nordvik Linen Scarf — Forest (dz)", kind: "outbound", qty: -60, from: "Paris Atelier Warehouse", to: "Nordvik Concept Store", at: "2026-07-16T15:00:00Z", by: "Rio Castellan" },
    { id: "am8", sku: "AV-4021", product: "Rue Faubourg Horn Buttons — Gross", kind: "inbound", qty: 80, from: "Horn Button Supplier", to: "Paris Atelier Warehouse", at: "2026-07-12T10:10:00Z", by: "Lucia Moreau" },
    { id: "am9", sku: "AV-1028", product: "Rivoli Wool Coat — Noir (dz)", kind: "outbound", qty: -8, from: "Paris Atelier Warehouse", to: "Maison Rivoli", at: "2026-07-06T09:15:00Z", by: "Rio Castellan" },
  ],
};

function deriveStatus(stock: number, reorderPoint: number): Product["status"] {
  if (stock === 0) return "out";
  if (stock <= reorderPoint) return "low";
  return "in_stock";
}

function productsFor(orgId: string): Product[] {
  const base = productBase[orgId] ?? productBase.meridian;
  return base.map((p) => ({ ...p, status: deriveStatus(p.stock, p.reorderPoint) }));
}

// ponytail: skus/utilization derived from productsFor instead of hand-typed, same trick as
// crm.ts's companiesFor — the locations grid can never drift out of sync with inventory.
function locationsFor(orgId: string): Location[] {
  const bases = locationBase[orgId] ?? locationBase.meridian;
  const products = productsFor(orgId);
  return bases.map((base) => {
    const here = products.filter((p) => p.location === base.name);
    const stock = here.reduce((sum, p) => sum + p.stock, 0);
    const capacity = here.reduce((sum, p) => sum + p.capacity, 0);
    return { ...base, skus: here.length, utilization: capacity ? Math.round((stock / capacity) * 100) : 0 };
  });
}

export async function getInventory(orgId: string): Promise<Product[]> {
  await delay();
  return productsFor(orgId);
}

export async function getProduct(orgId: string, id: string): Promise<Product | undefined> {
  await delay();
  return productsFor(orgId).find((p) => p.id === id);
}

export async function getLocations(orgId: string): Promise<Location[]> {
  await delay();
  return locationsFor(orgId);
}

export async function getMovements(orgId: string): Promise<Movement[]> {
  await delay();
  return [...(movementsData[orgId] ?? movementsData.meridian)];
}
