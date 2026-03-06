import type { Invoice, TerritoryConfig } from "@/lib/types";

function invoiceTotal(inv: Invoice): number {
  const lineTotal = inv.lineItems.reduce(
    (sum, li) => sum + li.quantity * li.unitPrice,
    0
  );
  const tax = inv.taxRate > 0 ? lineTotal * (inv.taxRate / 100) : 0;
  return lineTotal + tax;
}

export type PeriodFilter = "month" | "quarter" | "year" | "all";

export function filterByPeriod(invoices: Invoice[], period: PeriodFilter): Invoice[] {
  if (period === "all") return invoices;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  if (period === "quarter") {
    start.setMonth(Math.floor(now.getMonth() / 3) * 3);
  } else if (period === "year") {
    start.setMonth(0);
  }
  const startStr = start.toISOString();
  return invoices.filter((inv) => inv.createdAt >= startStr);
}

export type RevenuePoint = { label: string; revenue: number };

export function getRevenueByMonth(invoices: Invoice[]): RevenuePoint[] {
  const paid = invoices.filter((i) => i.status === "paid");
  const map = new Map<string, number>();
  for (const inv of paid) {
    const d = inv.paidAt ?? inv.createdAt;
    const key = d.slice(0, 7); // YYYY-MM
    map.set(key, (map.get(key) ?? 0) + invoiceTotal(inv));
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, revenue]) => ({ label, revenue }));
}

export type TerritoryBreakdown = { territory: string; revenue: number; count: number };

export function getRevenueByTerritory(
  invoices: Invoice[],
  territories: TerritoryConfig[]
): TerritoryBreakdown[] {
  const paid = invoices.filter((i) => i.status === "paid");
  const map = new Map<string, { revenue: number; count: number }>();
  for (const inv of paid) {
    const entry = map.get(inv.territoryId) ?? { revenue: 0, count: 0 };
    entry.revenue += invoiceTotal(inv);
    entry.count += 1;
    map.set(inv.territoryId, entry);
  }
  return Array.from(map.entries())
    .map(([id, data]) => ({
      territory: territories.find((t) => t.id === id)?.name ?? id,
      ...data,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export type ClientBreakdown = { client: string; revenue: number; count: number };

export function getRevenueByClient(invoices: Invoice[]): ClientBreakdown[] {
  const paid = invoices.filter((i) => i.status === "paid");
  const map = new Map<string, { revenue: number; count: number }>();
  for (const inv of paid) {
    const name = inv.clientName || "Unknown";
    const entry = map.get(name) ?? { revenue: 0, count: 0 };
    entry.revenue += invoiceTotal(inv);
    entry.count += 1;
    map.set(name, entry);
  }
  return Array.from(map.entries())
    .map(([client, data]) => ({ client, ...data }))
    .sort((a, b) => b.revenue - a.revenue);
}

export type TaxSummaryEntry = { territory: string; taxLabel: string; taxCollected: number };

export function getTaxSummary(
  invoices: Invoice[],
  territories: TerritoryConfig[]
): TaxSummaryEntry[] {
  const paid = invoices.filter((i) => i.status === "paid" && i.taxRate > 0);
  const map = new Map<string, number>();
  for (const inv of paid) {
    const lineTotal = inv.lineItems.reduce(
      (sum, li) => sum + li.quantity * li.unitPrice,
      0
    );
    const tax = lineTotal * (inv.taxRate / 100);
    map.set(inv.territoryId, (map.get(inv.territoryId) ?? 0) + tax);
  }
  return Array.from(map.entries())
    .map(([id, taxCollected]) => {
      const t = territories.find((t) => t.id === id);
      return {
        territory: t?.name ?? id,
        taxLabel: t?.taxLabel ?? "Tax",
        taxCollected,
      };
    })
    .sort((a, b) => b.taxCollected - a.taxCollected);
}

export type OutstandingSummary = {
  count: number;
  total: number;
  overdueCount: number;
  overdueTotal: number;
};

export function getOutstandingSummary(invoices: Invoice[]): OutstandingSummary {
  const sent = invoices.filter((i) => i.status === "sent");
  const today = new Date().toISOString().slice(0, 10);
  let overdueCount = 0;
  let overdueTotal = 0;
  let total = 0;
  for (const inv of sent) {
    const t = invoiceTotal(inv);
    total += t;
    if (inv.dueDate && inv.dueDate < today) {
      overdueCount += 1;
      overdueTotal += t;
    }
  }
  return { count: sent.length, total, overdueCount, overdueTotal };
}

export type StatusBreakdown = {
  draft: number;
  sent: number;
  paid: number;
  draftTotal: number;
  sentTotal: number;
  paidTotal: number;
};

export function getStatusBreakdown(invoices: Invoice[]): StatusBreakdown {
  const result: StatusBreakdown = {
    draft: 0, sent: 0, paid: 0,
    draftTotal: 0, sentTotal: 0, paidTotal: 0,
  };
  for (const inv of invoices) {
    const t = invoiceTotal(inv);
    if (inv.status === "draft") { result.draft++; result.draftTotal += t; }
    else if (inv.status === "sent") { result.sent++; result.sentTotal += t; }
    else if (inv.status === "paid") { result.paid++; result.paidTotal += t; }
  }
  return result;
}
