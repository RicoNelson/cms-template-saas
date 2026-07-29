import { delay } from "./core";

export type Invoice = {
  id: string;
  number: string;
  client: string;
  clientAddress: string;
  status: "draft" | "sent" | "paid" | "overdue";
  issued: string; // ISO date
  due: string; // ISO date
  lines: { description: string; qty: number; rate: number }[]; // rate in cents
  taxRate: number; // e.g. 0.08 = 8%
};

export type Expense = {
  id: string;
  vendor: string;
  category: string;
  amount: number; // cents
  date: string; // ISO date
  method: "card" | "transfer" | "cash";
  status: "pending" | "approved" | "reimbursed";
};

export type Account = {
  code: string;
  name: string;
  type: "asset" | "liability" | "equity" | "revenue" | "expense";
  balance: number; // cents
  children?: Account[];
};

export function invoiceTotals(invoice: Invoice): { subtotal: number; tax: number; total: number } {
  const subtotal = invoice.lines.reduce((sum, l) => sum + l.qty * l.rate, 0);
  const tax = Math.round(subtotal * invoice.taxRate);
  return { subtotal, tax, total: subtotal + tax };
}

const invoicesData: Record<string, Invoice[]> = {
  meridian: [
    { id: "inv1", number: "INV-1180", client: "Nordic Textiles", clientAddress: "118 Fjord Way, Bergen, Norway 5003", status: "paid", issued: "2026-02-03", due: "2026-02-17", taxRate: 0.08, lines: [{ description: "Freight lane management — Jan", qty: 1, rate: 620000 }, { description: "Customs brokerage", qty: 1, rate: 95000 }] },
    { id: "inv2", number: "INV-1181", client: "Baltic Steelworks", clientAddress: "22 Vabaduse Ave, Tallinn, Estonia 10111", status: "paid", issued: "2026-02-18", due: "2026-03-04", taxRate: 0.08, lines: [{ description: "Bonded storage — Feb", qty: 1, rate: 410000 }, { description: "Inland trucking", qty: 4, rate: 38000 }] },
    { id: "inv3", number: "INV-1182", client: "Alpine Foods Group", clientAddress: "14 Rue des Alpes, Lyon, France 69001", status: "paid", issued: "2026-03-05", due: "2026-03-19", taxRate: 0.08, lines: [{ description: "Cold chain distribution — Mar", qty: 1, rate: 560000 }, { description: "Temperature-controlled storage", qty: 2, rate: 64000 }] },
    { id: "inv4", number: "INV-1183", client: "Cascade Electronics", clientAddress: "88 Harborfront Rd, Gothenburg, Sweden 41107", status: "paid", issued: "2026-04-02", due: "2026-04-16", taxRate: 0.08, lines: [{ description: "Inbound consolidation — Apr", qty: 1, rate: 670000 }, { description: "Customs brokerage retainer", qty: 1, rate: 210000 }] },
    { id: "inv5", number: "INV-1184", client: "Solberg Furniture", clientAddress: "9 Fjellveien, Bergen, Norway 5006", status: "overdue", issued: "2026-04-20", due: "2026-05-04", taxRate: 0.08, lines: [{ description: "Floor-stock replenishment freight", qty: 1, rate: 180000 }, { description: "Warehousing — Apr", qty: 1, rate: 96000 }] },
    { id: "inv6", number: "INV-1185", client: "Delta Automotive Parts", clientAddress: "4410 Industrial Pkwy, Detroit, MI 48210", status: "paid", issued: "2026-05-05", due: "2026-05-19", taxRate: 0.08, lines: [{ description: "JIT parts delivery — May", qty: 1, rate: 740000 }, { description: "Dedicated fleet surcharge", qty: 1, rate: 88000 }] },
    { id: "inv7", number: "INV-1186", client: "Pinecrest Pharmaceuticals", clientAddress: "220 Beacon St, Boston, MA 02116", status: "overdue", issued: "2026-05-22", due: "2026-06-05", taxRate: 0.08, lines: [{ description: "Temp-controlled freight — May", qty: 1, rate: 920000 }, { description: "Cold chain compliance audit", qty: 1, rate: 145000 }] },
    { id: "inv8", number: "INV-1187", client: "Harbor & Lane", clientAddress: "300 Alaskan Way, Seattle, WA 98101", status: "paid", issued: "2026-06-08", due: "2026-06-22", taxRate: 0, lines: [{ description: "West Coast DC handling — Jun", qty: 1, rate: 842000 }] },
    { id: "inv9", number: "INV-1188", client: "Nordic Textiles", clientAddress: "118 Fjord Way, Bergen, Norway 5003", status: "overdue", issued: "2026-06-25", due: "2026-07-09", taxRate: 0.08, lines: [{ description: "Antwerp warehousing — Jun", qty: 1, rate: 420000 }, { description: "Freight lane management — Jun", qty: 1, rate: 610000 }] },
    { id: "inv10", number: "INV-1189", client: "Baltic Steelworks", clientAddress: "22 Vabaduse Ave, Tallinn, Estonia 10111", status: "paid", issued: "2026-07-08", due: "2026-07-22", taxRate: 0.08, lines: [{ description: "Annual freight contract — Jul (partial)", qty: 1, rate: 980000 }, { description: "Cross-dock trial fee", qty: 1, rate: 75000 }] },
    { id: "inv11", number: "INV-1190", client: "Cascade Electronics", clientAddress: "88 Harborfront Rd, Gothenburg, Sweden 41107", status: "sent", issued: "2026-07-16", due: "2026-07-30", taxRate: 0.08, lines: [{ description: "Customs brokerage retainer — Jul", qty: 1, rate: 210000 }, { description: "Bluetooth module inbound handling", qty: 60, rate: 1400 }] },
    { id: "inv12", number: "INV-1191", client: "Harborview Retail Group", clientAddress: "1500 1st Ave, Seattle, WA 98101", status: "draft", issued: "2026-07-24", due: "2026-08-07", taxRate: 0.08, lines: [{ description: "Reverse logistics program setup", qty: 1, rate: 430000 }, { description: "Returns processing — per unit", qty: 250, rate: 900 }] },
  ],
  northwind: [
    { id: "n-inv1", number: "INV-1180", client: "Northgate Hardware", clientAddress: "740 Blake St, Denver, CO 80202", status: "paid", issued: "2026-03-10", due: "2026-03-24", taxRate: 0.08, lines: [{ description: "Bulk fastener reorder program — Mar", qty: 1, rate: 320000 }] },
    { id: "n-inv2", number: "INV-1181", client: "Ridgeline Distributors", clientAddress: "2200 W 400 S, Salt Lake City, UT 84101", status: "paid", issued: "2026-04-14", due: "2026-04-28", taxRate: 0.08, lines: [{ description: "Master distribution agreement — Apr", qty: 1, rate: 540000 }, { description: "Freight surcharge", qty: 1, rate: 38000 }] },
    { id: "n-inv3", number: "INV-1182", client: "Summit Builders Supply", clientAddress: "88 Larimer St, Denver, CO 80202", status: "overdue", issued: "2026-05-19", due: "2026-06-02", taxRate: 0.08, lines: [{ description: "New account onboarding freight", qty: 1, rate: 210000 }] },
    { id: "n-inv4", number: "INV-1183", client: "Cascadia Home & Garden", clientAddress: "410 Occidental Ave, Seattle, WA 98104", status: "paid", issued: "2026-06-16", due: "2026-06-30", taxRate: 0.08, lines: [{ description: "Spring catalog order fulfillment", qty: 1, rate: 175000 }, { description: "Drop-ship handling", qty: 120, rate: 900 }] },
    { id: "n-inv5", number: "INV-1184", client: "Ridgeline Distributors", clientAddress: "2200 W 400 S, Salt Lake City, UT 84101", status: "overdue", issued: "2026-07-05", due: "2026-07-19", taxRate: 0.08, lines: [{ description: "Metric fastener line expansion — Jul", qty: 1, rate: 265000 }] },
    { id: "n-inv6", number: "INV-1185", client: "Northgate Hardware", clientAddress: "740 Blake St, Denver, CO 80202", status: "sent", issued: "2026-07-22", due: "2026-08-05", taxRate: 0.08, lines: [{ description: "Will-call counter pilot — Jul", qty: 1, rate: 98000 }, { description: "POS integration setup", qty: 1, rate: 64000 }] },
  ],
  atelier: [
    { id: "a-inv1", number: "INV-1180", client: "Maison Rivoli", clientAddress: "12 Rue du Faubourg, Paris, France 75008", status: "paid", issued: "2026-03-02", due: "2026-03-16", taxRate: 0.2, lines: [{ description: "Capsule collection wholesale — Mar", qty: 1, rate: 280000 }] },
    { id: "a-inv2", number: "INV-1181", client: "Lumière Boutique", clientAddress: "45 Rue Neuve, Brussels, Belgium 1000", status: "paid", issued: "2026-04-08", due: "2026-04-22", taxRate: 0.2, lines: [{ description: "Stockist trial order", qty: 1, rate: 62000 }] },
    { id: "a-inv3", number: "INV-1182", client: "Nordvik Concept Store", clientAddress: "8 Karl Johans Gate, Oslo, Norway 0154", status: "overdue", issued: "2026-05-14", due: "2026-05-28", taxRate: 0.2, lines: [{ description: "Autumn line stockist deal", qty: 1, rate: 98000 }, { description: "Window installation collab", qty: 1, rate: 41000 }] },
    { id: "a-inv4", number: "INV-1183", client: "Rue Faubourg Atelier Shop", clientAddress: "9 Rue Faubourg St-Honoré, Paris, France 75008", status: "paid", issued: "2026-06-10", due: "2026-06-24", taxRate: 0.2, lines: [{ description: "Reorder linen basics — Jun", qty: 1, rate: 35000 }] },
    { id: "a-inv5", number: "INV-1184", client: "Maison Rivoli", clientAddress: "12 Rue du Faubourg, Paris, France 75008", status: "overdue", issued: "2026-07-01", due: "2026-07-15", taxRate: 0.2, lines: [{ description: "Trunk show partnership — Jul", qty: 1, rate: 120000 }] },
    { id: "a-inv6", number: "INV-1185", client: "Nordvik Concept Store", clientAddress: "8 Karl Johans Gate, Oslo, Norway 0154", status: "sent", issued: "2026-07-20", due: "2026-08-03", taxRate: 0.2, lines: [{ description: "SS2027 co-production run — deposit", qty: 1, rate: 460000 }] },
    { id: "a-inv7", number: "INV-1186", client: "Lumière Boutique", clientAddress: "45 Rue Neuve, Brussels, Belgium 1000", status: "draft", issued: "2026-07-27", due: "2026-08-10", taxRate: 0.2, lines: [{ description: "SS2027 preview samples", qty: 1, rate: 38000 }] },
  ],
};

const expensesData: Record<string, Expense[]> = {
  meridian: [
    { id: "e1", vendor: "Delta Air Lines", category: "Travel", amount: 48200, date: "2026-07-02", method: "card", status: "reimbursed" },
    { id: "e2", vendor: "Slack Technologies", category: "Software & Subscriptions", amount: 12000, date: "2026-07-01", method: "card", status: "approved" },
    { id: "e3", vendor: "Port of Rotterdam Fuel Co.", category: "Fuel", amount: 186500, date: "2026-07-05", method: "transfer", status: "approved" },
    { id: "e4", vendor: "Staples", category: "Office Supplies", amount: 8940, date: "2026-07-08", method: "card", status: "reimbursed" },
    { id: "e5", vendor: "The Cargo Table Bistro", category: "Meals & Entertainment", amount: 15600, date: "2026-07-10", method: "cash", status: "pending" },
    { id: "e6", vendor: "Baltic Freight Insurers", category: "Professional Services", amount: 320000, date: "2026-06-18", method: "transfer", status: "approved" },
    { id: "e7", vendor: "Zoom Video Communications", category: "Software & Subscriptions", amount: 6900, date: "2026-06-15", method: "card", status: "reimbursed" },
    { id: "e8", vendor: "Nordic Rail Cargo", category: "Freight & Logistics", amount: 415000, date: "2026-06-22", method: "transfer", status: "approved" },
    { id: "e9", vendor: "Marriott Hotels", category: "Travel", amount: 68400, date: "2026-06-25", method: "card", status: "reimbursed" },
    { id: "e10", vendor: "City Power & Light", category: "Utilities", amount: 94200, date: "2026-07-12", method: "transfer", status: "pending" },
    { id: "e11", vendor: "Forklift Solutions Inc.", category: "Equipment", amount: 540000, date: "2026-05-30", method: "transfer", status: "approved" },
    { id: "e12", vendor: "LinkedIn Ads", category: "Marketing", amount: 45000, date: "2026-07-15", method: "card", status: "pending" },
    { id: "e13", vendor: "Uber", category: "Travel", amount: 5230, date: "2026-07-18", method: "card", status: "reimbursed" },
    { id: "e14", vendor: "QuickBooks", category: "Software & Subscriptions", amount: 9000, date: "2026-05-01", method: "card", status: "reimbursed" },
    { id: "e15", vendor: "Baltic Steelworks Legal Counsel", category: "Professional Services", amount: 275000, date: "2026-07-20", method: "transfer", status: "pending" },
  ],
  northwind: [
    { id: "n-e1", vendor: "Home Depot", category: "Equipment", amount: 62000, date: "2026-07-03", method: "card", status: "reimbursed" },
    { id: "n-e2", vendor: "Shell Fuel Services", category: "Fuel", amount: 138000, date: "2026-06-20", method: "transfer", status: "approved" },
    { id: "n-e3", vendor: "Slack Technologies", category: "Software & Subscriptions", amount: 9000, date: "2026-07-01", method: "card", status: "approved" },
    { id: "n-e4", vendor: "Rocky Mountain Diner", category: "Meals & Entertainment", amount: 8700, date: "2026-07-11", method: "cash", status: "pending" },
    { id: "n-e5", vendor: "Denver Freight Brokers", category: "Freight & Logistics", amount: 225000, date: "2026-06-14", method: "transfer", status: "approved" },
    { id: "n-e6", vendor: "Xcel Energy", category: "Utilities", amount: 51000, date: "2026-07-16", method: "transfer", status: "pending" },
    { id: "n-e7", vendor: "QuickBooks", category: "Software & Subscriptions", amount: 9000, date: "2026-05-05", method: "card", status: "reimbursed" },
  ],
  atelier: [
    { id: "a-e1", vendor: "Air France", category: "Travel", amount: 92000, date: "2026-06-28", method: "card", status: "reimbursed" },
    { id: "a-e2", vendor: "Adobe Creative Cloud", category: "Software & Subscriptions", amount: 5990, date: "2026-07-01", method: "card", status: "approved" },
    { id: "a-e3", vendor: "Café de Flore", category: "Meals & Entertainment", amount: 6400, date: "2026-07-09", method: "cash", status: "pending" },
    { id: "a-e4", vendor: "Atelier Linen Freight Co.", category: "Freight & Logistics", amount: 84000, date: "2026-06-19", method: "transfer", status: "approved" },
    { id: "a-e5", vendor: "EDF Énergie", category: "Utilities", amount: 21000, date: "2026-07-14", method: "transfer", status: "pending" },
    { id: "a-e6", vendor: "Studio Fixtures Paris", category: "Equipment", amount: 165000, date: "2026-05-22", method: "transfer", status: "approved" },
    { id: "a-e7", vendor: "QuickBooks", category: "Software & Subscriptions", amount: 4500, date: "2026-05-02", method: "card", status: "reimbursed" },
  ],
};

function leaf(code: string, name: string, type: Account["type"], balance: number): Account {
  return { code, name, type, balance };
}

// ponytail: parent balance is a rollup of its children rather than a hand-typed number,
// so the chart of accounts can't silently drift out of arithmetic balance.
function branch(code: string, name: string, type: Account["type"], children: Account[]): Account {
  return { code, name, type, balance: children.reduce((sum, c) => sum + c.balance, 0), children };
}

const accountsData: Record<string, Account[]> = {
  meridian: [
    branch("1000", "Assets", "asset", [
      leaf("1010", "Cash and cash equivalents", "asset", 61_200_000),
      leaf("1020", "Accounts receivable", "asset", 2_878_200),
      leaf("1030", "Inventory", "asset", 18_400_000),
      leaf("1040", "Prepaid expenses", "asset", 3_200_000),
      leaf("1050", "Accumulated depreciation", "asset", -4_800_000),
    ]),
    branch("2000", "Liabilities", "liability", [
      leaf("2010", "Accounts payable", "liability", 9_800_000),
      leaf("2020", "Accrued expenses", "liability", 3_400_000),
      leaf("2030", "Long-term debt", "liability", 22_000_000),
    ]),
    branch("3000", "Equity", "equity", [
      leaf("3010", "Owner's equity", "equity", 30_000_000),
      leaf("3020", "Retained earnings", "equity", 15_678_200),
    ]),
    branch("4000", "Revenue", "revenue", [
      leaf("4010", "Service revenue", "revenue", 178_600_000),
      leaf("4020", "Product sales", "revenue", 12_400_000),
    ]),
    branch("5000", "Expenses", "expense", [
      leaf("5010", "Cost of goods sold", "expense", 54_200_000),
      leaf("5020", "Operating expenses", "expense", 38_600_000),
      leaf("5030", "Payroll", "expense", 61_800_000),
    ]),
  ],
  northwind: [
    branch("1000", "Assets", "asset", [
      leaf("1010", "Cash and cash equivalents", "asset", 18_500_000),
      leaf("1020", "Accounts receivable", "asset", 687_960),
      leaf("1030", "Inventory", "asset", 6_200_000),
      leaf("1040", "Prepaid expenses", "asset", 980_000),
      leaf("1050", "Accumulated depreciation", "asset", -1_450_000),
    ]),
    branch("2000", "Liabilities", "liability", [
      leaf("2010", "Accounts payable", "liability", 3_100_000),
      leaf("2020", "Accrued expenses", "liability", 1_050_000),
      leaf("2030", "Long-term debt", "liability", 6_800_000),
    ]),
    branch("3000", "Equity", "equity", [
      leaf("3010", "Owner's equity", "equity", 9_000_000),
      leaf("3020", "Retained earnings", "equity", 4_967_960),
    ]),
    branch("4000", "Revenue", "revenue", [
      leaf("4010", "Service revenue", "revenue", 68_400_000),
      leaf("4020", "Product sales", "revenue", 5_200_000),
    ]),
    branch("5000", "Expenses", "expense", [
      leaf("5010", "Cost of goods sold", "expense", 24_800_000),
      leaf("5020", "Operating expenses", "expense", 16_200_000),
      leaf("5030", "Payroll", "expense", 22_400_000),
    ]),
  ],
  atelier: [
    branch("1000", "Assets", "asset", [
      leaf("1010", "Cash and cash equivalents", "asset", 2_800_000),
      leaf("1020", "Accounts receivable", "asset", 862_800),
      leaf("1030", "Inventory", "asset", 940_000),
      leaf("1040", "Prepaid expenses", "asset", 210_000),
      leaf("1050", "Accumulated depreciation", "asset", -320_000),
    ]),
    branch("2000", "Liabilities", "liability", [
      leaf("2010", "Accounts payable", "liability", 640_000),
      leaf("2020", "Accrued expenses", "liability", 180_000),
      leaf("2030", "Long-term debt", "liability", 900_000),
    ]),
    branch("3000", "Equity", "equity", [
      leaf("3010", "Owner's equity", "equity", 2_000_000),
      leaf("3020", "Retained earnings", "equity", 772_800),
    ]),
    branch("4000", "Revenue", "revenue", [
      leaf("4010", "Service revenue", "revenue", 9_600_000),
      leaf("4020", "Product sales", "revenue", 2_100_000),
    ]),
    branch("5000", "Expenses", "expense", [
      leaf("5010", "Cost of goods sold", "expense", 4_200_000),
      leaf("5020", "Operating expenses", "expense", 3_100_000),
      leaf("5030", "Payroll", "expense", 3_600_000),
    ]),
  ],
};

// ponytail: P&L/cashflow are plain dollars (not cents) like dashboard.ts's revenue series —
// BarChartCard/AreaChartCard have no valueFormatter, so cents would render as huge raw axis
// numbers. Summary tables/StatCards format these back to currency via formatMoney(v * 100).
const pnlData: Record<string, { month: string; income: number; expenses: number }[]> = {
  meridian: [
    { month: "Feb", income: 82000, expenses: 61000 },
    { month: "Mar", income: 89500, expenses: 63500 },
    { month: "Apr", income: 96800, expenses: 68200 },
    { month: "May", income: 104200, expenses: 71000 },
    { month: "Jun", income: 115600, expenses: 76800 },
    { month: "Jul", income: 126400, expenses: 81200 },
  ],
  northwind: [
    { month: "Feb", income: 50000, expenses: 42000 },
    { month: "Mar", income: 54000, expenses: 43500 },
    { month: "Apr", income: 58500, expenses: 45000 },
    { month: "May", income: 62800, expenses: 47200 },
    { month: "Jun", income: 68500, expenses: 50100 },
    { month: "Jul", income: 75200, expenses: 53800 },
  ],
  atelier: [
    { month: "Feb", income: 10800, expenses: 11500 },
    { month: "Mar", income: 12100, expenses: 12400 },
    { month: "Apr", income: 13600, expenses: 13200 },
    { month: "May", income: 14800, expenses: 14100 },
    { month: "Jun", income: 16500, expenses: 15200 },
    { month: "Jul", income: 18100, expenses: 16400 },
  ],
};

const cashflowData: Record<string, { month: string; inflow: number; outflow: number }[]> = {
  meridian: [
    { month: "Feb", inflow: 78000, outflow: 64000 },
    { month: "Mar", inflow: 85000, outflow: 66500 },
    { month: "Apr", inflow: 93500, outflow: 70200 },
    { month: "May", inflow: 99800, outflow: 73500 },
    { month: "Jun", inflow: 112000, outflow: 79000 },
    { month: "Jul", inflow: 121000, outflow: 83500 },
  ],
  northwind: [
    { month: "Feb", inflow: 47000, outflow: 44500 },
    { month: "Mar", inflow: 51500, outflow: 46000 },
    { month: "Apr", inflow: 56000, outflow: 48500 },
    { month: "May", inflow: 60500, outflow: 50800 },
    { month: "Jun", inflow: 66000, outflow: 54200 },
    { month: "Jul", inflow: 72500, outflow: 58500 },
  ],
  atelier: [
    { month: "Feb", inflow: 9800, outflow: 12500 },
    { month: "Mar", inflow: 11200, outflow: 13100 },
    { month: "Apr", inflow: 12600, outflow: 13800 },
    { month: "May", inflow: 14100, outflow: 14600 },
    { month: "Jun", inflow: 15800, outflow: 15200 },
    { month: "Jul", inflow: 17400, outflow: 16100 },
  ],
};

export async function getInvoices(orgId: string): Promise<Invoice[]> {
  await delay();
  return invoicesData[orgId] ?? invoicesData.meridian;
}

export async function getInvoice(orgId: string, id: string): Promise<Invoice | undefined> {
  await delay();
  return (invoicesData[orgId] ?? invoicesData.meridian).find((i) => i.id === id);
}

export async function getExpenses(orgId: string): Promise<Expense[]> {
  await delay();
  return expensesData[orgId] ?? expensesData.meridian;
}

export async function getAccounts(orgId: string): Promise<Account[]> {
  await delay();
  return accountsData[orgId] ?? accountsData.meridian;
}

export async function getPnl(orgId: string): Promise<{ month: string; income: number; expenses: number }[]> {
  await delay();
  return pnlData[orgId] ?? pnlData.meridian;
}

export async function getCashflow(orgId: string): Promise<{ month: string; inflow: number; outflow: number }[]> {
  await delay();
  return cashflowData[orgId] ?? cashflowData.meridian;
}
