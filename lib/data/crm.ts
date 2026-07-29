import { delay } from "./core";

export type Contact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  status: "lead" | "active" | "churned";
  owner: string;
  lastActivity: string;
};

export type Company = {
  id: string;
  name: string;
  domain: string;
  industry: string;
  size: string;
  deals: number;
  value: number; // cents, open pipeline only
};

export type DealStage = "qualified" | "meeting" | "proposal" | "negotiation" | "won";

export const DEAL_STAGES: { id: DealStage; label: string }[] = [
  { id: "qualified", label: "Qualified" },
  { id: "meeting", label: "Meeting" },
  { id: "proposal", label: "Proposal" },
  { id: "negotiation", label: "Negotiation" },
  { id: "won", label: "Won" },
];

export type Deal = {
  id: string;
  name: string;
  company: string;
  value: number; // cents
  stage: DealStage;
  owner: string;
  closeDate: string;
};

export type ContactActivity = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
};

const contactsData: Record<string, Contact[]> = {
  meridian: [
    { id: "c1", name: "Elin Brekke", email: "elin.brekke@nordictextiles.co", phone: "+47 21 93 04 12", company: "Nordic Textiles", title: "VP Supply Chain", status: "active", owner: "Rio Castellan", lastActivity: "2026-07-24" },
    { id: "c2", name: "Marcus Devries", email: "marcus.devries@nordictextiles.co", phone: "+47 21 93 04 45", company: "Nordic Textiles", title: "Logistics Manager", status: "active", owner: "Rio Castellan", lastActivity: "2026-07-10" },
    { id: "c3", name: "Ingrid Solvang", email: "ingrid.solvang@balticsteelworks.eu", phone: "+372 5 555 0142", company: "Baltic Steelworks", title: "Head of Procurement", status: "lead", owner: "Imani Weber", lastActivity: "2026-07-22" },
    { id: "c4", name: "Rutger Hansen", email: "rutger.hansen@balticsteelworks.eu", phone: "+372 5 555 0198", company: "Baltic Steelworks", title: "Operations Director", status: "active", owner: "Imani Weber", lastActivity: "2026-06-18" },
    { id: "c5", name: "Camille Duarte", email: "camille.duarte@alpinefoodsgroup.com", phone: "+33 4 72 10 55 20", company: "Alpine Foods Group", title: "Distribution Lead", status: "lead", owner: "Tomas Lindqvist", lastActivity: "2026-07-26" },
    { id: "c6", name: "Soren Aas", email: "soren.aas@solbergfurniture.no", phone: "+47 55 30 12 88", company: "Solberg Furniture", title: "Founder", status: "churned", owner: "Priya Raman", lastActivity: "2026-04-02" },
    { id: "c7", name: "Petra Lindholm", email: "petra.lindholm@cascade-electronics.com", phone: "+46 8 120 445", company: "Cascade Electronics", title: "VP Operations", status: "active", owner: "Tomas Lindqvist", lastActivity: "2026-07-19" },
    { id: "c8", name: "Dmitri Volkov", email: "dmitri.volkov@cascade-electronics.com", phone: "+46 8 120 481", company: "Cascade Electronics", title: "Warehouse Director", status: "lead", owner: "Tomas Lindqvist", lastActivity: "2026-07-15" },
    { id: "c9", name: "Anya Petrov", email: "anya.petrov@harborviewretail.com", phone: "+1 206 555 0134", company: "Harborview Retail Group", title: "Category Manager", status: "active", owner: "Jules Ferreira", lastActivity: "2026-07-20" },
    { id: "c10", name: "Wesley Okoro", email: "wesley.okoro@harborviewretail.com", phone: "+1 206 555 0177", company: "Harborview Retail Group", title: "VP Merchandising", status: "lead", owner: "Jules Ferreira", lastActivity: "2026-07-27" },
    { id: "c11", name: "Naomi Fischer", email: "naomi.fischer@pinecrestpharma.com", phone: "+1 617 555 0192", company: "Pinecrest Pharmaceuticals", title: "Director of Logistics", status: "active", owner: "Rio Castellan", lastActivity: "2026-07-08" },
    { id: "c12", name: "Hugo Alarcon", email: "hugo.alarcon@deltaautoparts.com", phone: "+1 313 555 0165", company: "Delta Automotive Parts", title: "Supply Chain Manager", status: "lead", owner: "Priya Raman", lastActivity: "2026-07-25" },
    { id: "c13", name: "Beatrice Nyholm", email: "beatrice.nyholm@deltaautoparts.com", phone: "+1 313 555 0140", company: "Delta Automotive Parts", title: "Plant Manager", status: "churned", owner: "Priya Raman", lastActivity: "2026-03-14" },
  ],
  northwind: [
    { id: "n1", name: "Grant Whitfield", email: "grant.whitfield@northgatehardware.com", phone: "+1 720 555 0110", company: "Northgate Hardware", title: "Purchasing Director", status: "active", owner: "Hana Sato", lastActivity: "2026-07-25" },
    { id: "n2", name: "Lena Voss", email: "lena.voss@northgatehardware.com", phone: "+1 720 555 0144", company: "Northgate Hardware", title: "Store Operations Manager", status: "lead", owner: "Hana Sato", lastActivity: "2026-07-18" },
    { id: "n3", name: "Cole Bannister", email: "cole.bannister@ridgelinedist.com", phone: "+1 385 555 0187", company: "Ridgeline Distributors", title: "VP Sales", status: "active", owner: "Rio Castellan", lastActivity: "2026-07-27" },
    { id: "n4", name: "Priya Deshmukh", email: "priya.deshmukh@ridgelinedist.com", phone: "+1 385 555 0122", company: "Ridgeline Distributors", title: "Inventory Planner", status: "active", owner: "Owen Gallagher", lastActivity: "2026-06-30" },
    { id: "n5", name: "Marcus Webb", email: "marcus.webb@summitbuilderssupply.com", phone: "+1 303 555 0199", company: "Summit Builders Supply", title: "Owner", status: "lead", owner: "Owen Gallagher", lastActivity: "2026-07-21" },
    { id: "n6", name: "Fiona Larsson", email: "fiona.larsson@cascadiahg.com", phone: "+1 206 555 0166", company: "Cascadia Home & Garden", title: "Buyer", status: "churned", owner: "Hana Sato", lastActivity: "2026-02-11" },
    { id: "n7", name: "Derek Osei", email: "derek.osei@cascadiahg.com", phone: "+1 206 555 0188", company: "Cascadia Home & Garden", title: "Merchandising Lead", status: "lead", owner: "Owen Gallagher", lastActivity: "2026-07-24" },
  ],
  atelier: [
    { id: "a1", name: "Margaux Chevalier", email: "margaux.chevalier@maisonrivoli.fr", phone: "+33 1 42 96 10 30", company: "Maison Rivoli", title: "Creative Director", status: "active", owner: "Lucia Moreau", lastActivity: "2026-07-28" },
    { id: "a2", name: "Théo Lambert", email: "theo.lambert@maisonrivoli.fr", phone: "+33 1 42 96 10 55", company: "Maison Rivoli", title: "Production Manager", status: "active", owner: "Lucia Moreau", lastActivity: "2026-07-14" },
    { id: "a3", name: "Simone Vantongeren", email: "simone.v@lumiereboutique.com", phone: "+32 2 512 44 90", company: "Lumière Boutique", title: "Owner", status: "lead", owner: "Rio Castellan", lastActivity: "2026-07-22" },
    { id: "a4", name: "Kasper Lindberg", email: "kasper.lindberg@nordvikconcept.no", phone: "+47 22 41 09 66", company: "Nordvik Concept Store", title: "Buying Manager", status: "lead", owner: "Lucia Moreau", lastActivity: "2026-07-19" },
    { id: "a5", name: "Odile Faure", email: "odile.faure@ruefaubourg.fr", phone: "+33 1 48 87 22 10", company: "Rue Faubourg Atelier Shop", title: "Owner", status: "churned", owner: "Rio Castellan", lastActivity: "2026-01-30" },
    { id: "a6", name: "Ines Andrade", email: "ines.andrade@nordvikconcept.no", phone: "+47 22 41 09 81", company: "Nordvik Concept Store", title: "Merchandiser", status: "active", owner: "Lucia Moreau", lastActivity: "2026-06-25" },
  ],
};

type CompanyBase = { id: string; name: string; domain: string; industry: string; size: string };

const companyBase: Record<string, CompanyBase[]> = {
  meridian: [
    { id: "co1", name: "Nordic Textiles", domain: "nordictextiles.co", industry: "Textiles & Apparel", size: "500-1,000 employees" },
    { id: "co2", name: "Baltic Steelworks", domain: "balticsteelworks.eu", industry: "Industrial Manufacturing", size: "1,000-5,000 employees" },
    { id: "co3", name: "Alpine Foods Group", domain: "alpinefoodsgroup.com", industry: "Food & Beverage", size: "200-500 employees" },
    { id: "co4", name: "Solberg Furniture", domain: "solbergfurniture.no", industry: "Furniture & Home Goods", size: "100-200 employees" },
    { id: "co5", name: "Cascade Electronics", domain: "cascade-electronics.com", industry: "Consumer Electronics", size: "500-1,000 employees" },
    { id: "co6", name: "Harborview Retail Group", domain: "harborviewretail.com", industry: "Retail", size: "1,000-5,000 employees" },
    { id: "co7", name: "Pinecrest Pharmaceuticals", domain: "pinecrestpharma.com", industry: "Pharmaceuticals", size: "5,000+ employees" },
    { id: "co8", name: "Delta Automotive Parts", domain: "deltaautoparts.com", industry: "Automotive", size: "200-500 employees" },
  ],
  northwind: [
    { id: "n-co1", name: "Northgate Hardware", domain: "northgatehardware.com", industry: "Hardware Retail", size: "50-100 employees" },
    { id: "n-co2", name: "Ridgeline Distributors", domain: "ridgelinedist.com", industry: "Wholesale Distribution", size: "200-500 employees" },
    { id: "n-co3", name: "Summit Builders Supply", domain: "summitbuilderssupply.com", industry: "Building Materials", size: "100-200 employees" },
    { id: "n-co4", name: "Cascadia Home & Garden", domain: "cascadiahg.com", industry: "Home & Garden Retail", size: "50-100 employees" },
  ],
  atelier: [
    { id: "a-co1", name: "Maison Rivoli", domain: "maisonrivoli.fr", industry: "Fashion House", size: "20-50 employees" },
    { id: "a-co2", name: "Lumière Boutique", domain: "lumiereboutique.com", industry: "Specialty Retail", size: "10-20 employees" },
    { id: "a-co3", name: "Nordvik Concept Store", domain: "nordvikconcept.no", industry: "Concept Retail", size: "20-50 employees" },
    { id: "a-co4", name: "Rue Faubourg Atelier Shop", domain: "ruefaubourg.fr", industry: "Boutique Retail", size: "1-10 employees" },
  ],
};

const dealsData: Record<string, Deal[]> = {
  meridian: [
    { id: "d1", name: "Nordic Textiles — Q4 freight lane renewal", company: "Nordic Textiles", value: 8_600_000, stage: "negotiation", owner: "Rio Castellan", closeDate: "2026-08-15" },
    { id: "d2", name: "Nordic Textiles — Antwerp warehousing expansion", company: "Nordic Textiles", value: 4_200_000, stage: "proposal", owner: "Rio Castellan", closeDate: "2026-09-01" },
    { id: "d3", name: "Baltic Steelworks — bonded storage pilot", company: "Baltic Steelworks", value: 3_150_000, stage: "qualified", owner: "Imani Weber", closeDate: "2026-09-20" },
    { id: "d4", name: "Baltic Steelworks — annual freight contract", company: "Baltic Steelworks", value: 12_400_000, stage: "meeting", owner: "Imani Weber", closeDate: "2026-08-28" },
    { id: "d5", name: "Alpine Foods Group — cold chain distribution", company: "Alpine Foods Group", value: 5_600_000, stage: "qualified", owner: "Tomas Lindqvist", closeDate: "2026-09-12" },
    { id: "d6", name: "Cascade Electronics — Q3 inbound consolidation", company: "Cascade Electronics", value: 6_700_000, stage: "negotiation", owner: "Tomas Lindqvist", closeDate: "2026-08-10" },
    { id: "d7", name: "Cascade Electronics — customs brokerage retainer", company: "Cascade Electronics", value: 2_100_000, stage: "proposal", owner: "Tomas Lindqvist", closeDate: "2026-08-22" },
    { id: "d8", name: "Harborview Retail Group — West Coast DC contract", company: "Harborview Retail Group", value: 15_800_000, stage: "meeting", owner: "Jules Ferreira", closeDate: "2026-09-05" },
    { id: "d9", name: "Harborview Retail Group — reverse logistics program", company: "Harborview Retail Group", value: 4_300_000, stage: "qualified", owner: "Jules Ferreira", closeDate: "2026-09-18" },
    { id: "d10", name: "Pinecrest Pharmaceuticals — temp-controlled freight", company: "Pinecrest Pharmaceuticals", value: 9_200_000, stage: "negotiation", owner: "Rio Castellan", closeDate: "2026-08-18" },
    { id: "d11", name: "Delta Automotive Parts — JIT parts delivery", company: "Delta Automotive Parts", value: 7_400_000, stage: "proposal", owner: "Priya Raman", closeDate: "2026-08-30" },
    { id: "d12", name: "Nordic Textiles — 2026 lane renewal", company: "Nordic Textiles", value: 9_100_000, stage: "won", owner: "Rio Castellan", closeDate: "2026-06-01" },
    { id: "d13", name: "Solberg Furniture — floor-stock replenishment", company: "Solberg Furniture", value: 1_800_000, stage: "won", owner: "Priya Raman", closeDate: "2026-05-14" },
    { id: "d14", name: "Baltic Steelworks — Tallinn cross-dock trial", company: "Baltic Steelworks", value: 2_600_000, stage: "meeting", owner: "Imani Weber", closeDate: "2026-09-25" },
  ],
  northwind: [
    { id: "n-d1", name: "Northgate Hardware — bulk fastener reorder program", company: "Northgate Hardware", value: 1_450_000, stage: "negotiation", owner: "Hana Sato", closeDate: "2026-08-12" },
    { id: "n-d2", name: "Northgate Hardware — Q4 seasonal stock", company: "Northgate Hardware", value: 890_000, stage: "qualified", owner: "Hana Sato", closeDate: "2026-09-02" },
    { id: "n-d3", name: "Ridgeline Distributors — 2026 master distribution agreement", company: "Ridgeline Distributors", value: 6_200_000, stage: "negotiation", owner: "Rio Castellan", closeDate: "2026-08-20" },
    { id: "n-d4", name: "Ridgeline Distributors — metric fastener line expansion", company: "Ridgeline Distributors", value: 2_100_000, stage: "proposal", owner: "Owen Gallagher", closeDate: "2026-08-29" },
    { id: "n-d5", name: "Summit Builders Supply — new account onboarding", company: "Summit Builders Supply", value: 3_300_000, stage: "meeting", owner: "Owen Gallagher", closeDate: "2026-09-10" },
    { id: "n-d6", name: "Cascadia Home & Garden — spring catalog order", company: "Cascadia Home & Garden", value: 1_750_000, stage: "won", owner: "Hana Sato", closeDate: "2026-05-18" },
    { id: "n-d7", name: "Northgate Hardware — will-call counter pilot", company: "Northgate Hardware", value: 640_000, stage: "qualified", owner: "Hana Sato", closeDate: "2026-09-15" },
  ],
  atelier: [
    { id: "a-d1", name: "Maison Rivoli — capsule collection wholesale order", company: "Maison Rivoli", value: 2_800_000, stage: "won", owner: "Lucia Moreau", closeDate: "2026-07-01" },
    { id: "a-d2", name: "Maison Rivoli — SS2027 co-production run", company: "Maison Rivoli", value: 4_600_000, stage: "negotiation", owner: "Lucia Moreau", closeDate: "2026-08-25" },
    { id: "a-d3", name: "Lumière Boutique — stockist trial order", company: "Lumière Boutique", value: 620_000, stage: "qualified", owner: "Rio Castellan", closeDate: "2026-09-05" },
    { id: "a-d4", name: "Nordvik Concept Store — autumn line stockist deal", company: "Nordvik Concept Store", value: 980_000, stage: "meeting", owner: "Lucia Moreau", closeDate: "2026-08-18" },
    { id: "a-d5", name: "Nordvik Concept Store — window installation collab", company: "Nordvik Concept Store", value: 410_000, stage: "proposal", owner: "Lucia Moreau", closeDate: "2026-08-30" },
    { id: "a-d6", name: "Rue Faubourg Atelier Shop — reorder linen basics", company: "Rue Faubourg Atelier Shop", value: 350_000, stage: "won", owner: "Rio Castellan", closeDate: "2026-02-10" },
    { id: "a-d7", name: "Maison Rivoli — trunk show partnership", company: "Maison Rivoli", value: 1_200_000, stage: "qualified", owner: "Lucia Moreau", closeDate: "2026-09-22" },
  ],
};

// ponytail: Company.deals/value are derived from dealsData (open pipeline only) instead of
// hand-typed, so the companies table and deals board can never drift out of sync.
function companiesFor(orgId: string): Company[] {
  const bases = companyBase[orgId] ?? companyBase.meridian;
  const deals = dealsData[orgId] ?? dealsData.meridian;
  return bases.map((base) => {
    const open = deals.filter((d) => d.company === base.name && d.stage !== "won");
    return { ...base, deals: open.length, value: open.reduce((sum, d) => sum + d.value, 0) };
  });
}

function shiftDate(iso: string, daysBack: number): string {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() - daysBack);
  return d.toISOString().slice(0, 10);
}

// ponytail: activity is templated from real contact/company fixtures (deterministic, no
// runtime faker) rather than hand-authored per contact — same trick as content.ts's body().
const ACTIVITY_TEMPLATES: Record<Contact["status"], [string, string, string]> = {
  lead: ["Discovery call", "Needs assessment sent", "Follow-up scheduled"],
  active: ["Quarterly check-in", "Contract renewal discussion", "Updated pricing sent"],
  churned: ["Exit interview", "Win-back outreach", "No response — marked inactive"],
};

function activityFor(contact: Contact): ContactActivity[] {
  const [first, second, third] = ACTIVITY_TEMPLATES[contact.status];
  return [
    {
      id: `${contact.id}-a1`,
      title: first,
      description: `${contact.owner} spoke with ${contact.name} (${contact.title}, ${contact.company}) about current needs.`,
      timestamp: shiftDate(contact.lastActivity, 18),
    },
    {
      id: `${contact.id}-a2`,
      title: second,
      description: `${contact.owner} followed up with ${contact.name} at ${contact.company}.`,
      timestamp: shiftDate(contact.lastActivity, 7),
    },
    {
      id: `${contact.id}-a3`,
      title: third,
      description: `Logged by ${contact.owner} after the most recent touchpoint with ${contact.name}.`,
      timestamp: contact.lastActivity,
    },
  ];
}

export async function getContacts(orgId: string): Promise<Contact[]> {
  await delay();
  return [...(contactsData[orgId] ?? contactsData.meridian)];
}

export async function getContact(orgId: string, id: string): Promise<Contact | undefined> {
  await delay();
  return (contactsData[orgId] ?? contactsData.meridian).find((c) => c.id === id);
}

export async function getContactActivity(orgId: string, id: string): Promise<ContactActivity[]> {
  await delay();
  const contact = (contactsData[orgId] ?? contactsData.meridian).find((c) => c.id === id);
  return contact ? activityFor(contact) : [];
}

export async function getCompanies(orgId: string): Promise<Company[]> {
  await delay();
  return companiesFor(orgId);
}

export async function getDeals(orgId: string): Promise<Deal[]> {
  await delay();
  return [...(dealsData[orgId] ?? dealsData.meridian)];
}
