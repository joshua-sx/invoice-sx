import { describe, it, expect } from "vitest";
import type { Invoice } from "@/lib/types";
import {
  getRevenueByMonth,
  getRevenueByTerritory,
  getRevenueByClient,
  getTaxSummary,
  getOutstandingSummary,
  getStatusBreakdown,
  filterByPeriod,
} from "@/lib/analytics";

const TERRITORIES = [
  { id: "sxm", name: "Sint Maarten", code: "SXM", currency: "ANG", currencySymbol: "NAf.", taxDisplay: "required" as const, taxLabel: "TOT", taxDescription: "", mandatoryFields: [], bankIdentifierLabel: "", bankOptions: [], businessEntityTypes: [] },
  { id: "cuw", name: "Curacao", code: "CUW", currency: "ANG", currencySymbol: "NAf.", taxDisplay: "required" as const, taxLabel: "OB", taxDescription: "", mandatoryFields: [], bankIdentifierLabel: "", bankOptions: [], businessEntityTypes: [] },
];

function makeInvoice(overrides: Partial<Invoice>): Invoice {
  return {
    id: "inv-1",
    territoryId: "sxm",
    businessName: "Test",
    businessType: "SP",
    businessTaxId: "",
    businessAddress: "",
    clientName: "Acme",
    clientAddress: "",
    invoiceNumber: "SXM-2026-001",
    issueDate: "2026-01-15",
    dueDate: "2026-02-15",
    currency: "ANG",
    bankName: "",
    bankIdentifier: "",
    paymentInstructions: "",
    notes: "",
    taxRate: 5,
    lineItems: [{ id: "l1", description: "Work", quantity: 1, unitPrice: 1000 }],
    updatedAt: "2026-01-15T00:00:00Z",
    status: "paid",
    createdAt: "2026-01-15T00:00:00Z",
    paidAt: "2026-01-20T00:00:00Z",
    ...overrides,
  };
}

describe("getStatusBreakdown", () => {
  it("counts invoices by status", () => {
    const invoices = [
      makeInvoice({ id: "1", status: "draft" }),
      makeInvoice({ id: "2", status: "sent" }),
      makeInvoice({ id: "3", status: "paid" }),
      makeInvoice({ id: "4", status: "paid" }),
    ];
    const result = getStatusBreakdown(invoices);
    expect(result.draft).toBe(1);
    expect(result.sent).toBe(1);
    expect(result.paid).toBe(2);
  });

  it("computes totals per status", () => {
    const invoices = [
      makeInvoice({ id: "1", status: "paid", lineItems: [{ id: "l1", description: "", quantity: 1, unitPrice: 200 }], taxRate: 0 }),
      makeInvoice({ id: "2", status: "sent", lineItems: [{ id: "l2", description: "", quantity: 2, unitPrice: 100 }], taxRate: 0 }),
    ];
    const result = getStatusBreakdown(invoices);
    expect(result.paidTotal).toBe(200);
    expect(result.sentTotal).toBe(200);
  });
});

describe("getRevenueByMonth", () => {
  it("groups paid invoices by month", () => {
    const invoices = [
      makeInvoice({ id: "1", paidAt: "2026-01-20T00:00:00Z" }),
      makeInvoice({ id: "2", paidAt: "2026-01-25T00:00:00Z" }),
      makeInvoice({ id: "3", paidAt: "2026-02-10T00:00:00Z" }),
      makeInvoice({ id: "4", status: "sent" }), // excluded
    ];
    const result = getRevenueByMonth(invoices);
    expect(result).toHaveLength(2);
    expect(result[0].label).toBe("2026-01");
    expect(result[1].label).toBe("2026-02");
  });
});

describe("getRevenueByTerritory", () => {
  it("groups by territory", () => {
    const invoices = [
      makeInvoice({ id: "1", territoryId: "sxm" }),
      makeInvoice({ id: "2", territoryId: "cuw" }),
      makeInvoice({ id: "3", territoryId: "sxm" }),
    ];
    const result = getRevenueByTerritory(invoices, TERRITORIES);
    expect(result).toHaveLength(2);
    expect(result[0].territory).toBe("Sint Maarten");
    expect(result[0].count).toBe(2);
  });
});

describe("getRevenueByClient", () => {
  it("groups by client name", () => {
    const invoices = [
      makeInvoice({ id: "1", clientName: "Acme" }),
      makeInvoice({ id: "2", clientName: "Bob LLC" }),
      makeInvoice({ id: "3", clientName: "Acme" }),
    ];
    const result = getRevenueByClient(invoices);
    expect(result).toHaveLength(2);
    expect(result[0].client).toBe("Acme");
    expect(result[0].count).toBe(2);
  });
});

describe("getTaxSummary", () => {
  it("sums tax collected per territory", () => {
    const invoices = [
      makeInvoice({ id: "1", territoryId: "sxm", taxRate: 5, lineItems: [{ id: "l1", description: "", quantity: 1, unitPrice: 1000 }] }),
      makeInvoice({ id: "2", territoryId: "cuw", taxRate: 6, lineItems: [{ id: "l2", description: "", quantity: 1, unitPrice: 500 }] }),
    ];
    const result = getTaxSummary(invoices, TERRITORIES);
    expect(result).toHaveLength(2);
    const sxm = result.find((r) => r.territory === "Sint Maarten");
    expect(sxm?.taxCollected).toBe(50); // 1000 * 5%
    const cuw = result.find((r) => r.territory === "Curacao");
    expect(cuw?.taxCollected).toBe(30); // 500 * 6%
  });
});

describe("getOutstandingSummary", () => {
  it("counts outstanding and overdue", () => {
    const invoices = [
      makeInvoice({ id: "1", status: "sent", dueDate: "2020-01-01", lineItems: [{ id: "l1", description: "", quantity: 1, unitPrice: 500 }], taxRate: 0 }),
      makeInvoice({ id: "2", status: "sent", dueDate: "2099-12-31", lineItems: [{ id: "l2", description: "", quantity: 1, unitPrice: 300 }], taxRate: 0 }),
      makeInvoice({ id: "3", status: "paid" }),
    ];
    const result = getOutstandingSummary(invoices);
    expect(result.count).toBe(2);
    expect(result.total).toBe(800);
    expect(result.overdueCount).toBe(1);
    expect(result.overdueTotal).toBe(500);
  });
});

describe("filterByPeriod", () => {
  it("returns all for 'all' period", () => {
    const invoices = [makeInvoice({ id: "1", createdAt: "2020-01-01T00:00:00Z" })];
    expect(filterByPeriod(invoices, "all")).toHaveLength(1);
  });
});
