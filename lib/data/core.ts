// ponytail: fixed tiny delay fakes network; swap lib/data fn bodies for real fetches in production.
export const delay = (ms = 120) => new Promise<void>((r) => setTimeout(r, ms));

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
