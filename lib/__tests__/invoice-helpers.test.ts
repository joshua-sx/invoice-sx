import { describe, it, expect } from "vitest";
import { computeTotals, formatDate, createDefaultDraft } from "@/lib/invoice-helpers";
import type { TerritoryConfig, InvoiceDraft } from "@/lib/types";

const baseTerr: TerritoryConfig = {
  id: "test",
  name: "Test",
  code: "TST",
  currency: "USD",
  currencySymbol: "$",
  taxDisplay: "required",
  taxLabel: "TAX",
  taxDescription: "Test tax",
  mandatoryFields: [],
  bankIdentifierLabel: "Account",
  bankOptions: ["Bank A"],
  businessEntityTypes: ["Sole Proprietorship"],
};

function makeDraft(overrides: Partial<InvoiceDraft> = {}): InvoiceDraft {
  return {
    id: "test",
    territoryId: "test",
    businessName: "Test",
    businessType: "SP",
    businessTaxId: "",
    businessAddress: "",
    clientName: "",
    clientAddress: "",
    invoiceNumber: "INV-001",
    issueDate: "2026-01-01",
    dueDate: "",
    currency: "USD",
    bankName: "Bank A",
    bankIdentifier: "",
    paymentInstructions: "",
    notes: "",
    taxRate: 10,
    lineItems: [{ id: "1", description: "Service", quantity: 2, unitPrice: 100 }],
    updatedAt: "",
    ...overrides,
  };
}

describe("computeTotals", () => {
  it("computes subtotal, tax, and total for required tax", () => {
    const result = computeTotals(makeDraft(), baseTerr);
    expect(result.subtotal).toBe(200);
    expect(result.tax).toBe(20);
    expect(result.total).toBe(220);
    expect(result.shouldShowTax).toBe(true);
  });

  it("returns zero tax when territory has prohibited tax", () => {
    const terr = { ...baseTerr, taxDisplay: "prohibited" as const };
    const result = computeTotals(makeDraft(), terr);
    expect(result.subtotal).toBe(200);
    expect(result.tax).toBe(0);
    expect(result.total).toBe(200);
    expect(result.shouldShowTax).toBe(false);
  });

  it("returns zero tax when territory has discouraged tax", () => {
    const terr = { ...baseTerr, taxDisplay: "discouraged" as const };
    const result = computeTotals(makeDraft(), terr);
    expect(result.subtotal).toBe(200);
    expect(result.tax).toBe(0);
    expect(result.total).toBe(200);
    expect(result.shouldShowTax).toBe(false);
  });

  it("handles empty line items", () => {
    const result = computeTotals(makeDraft({ lineItems: [] }), baseTerr);
    expect(result.subtotal).toBe(0);
    expect(result.total).toBe(0);
  });

  it("handles multiple line items", () => {
    const draft = makeDraft({
      lineItems: [
        { id: "1", description: "A", quantity: 1, unitPrice: 50 },
        { id: "2", description: "B", quantity: 3, unitPrice: 30 },
      ],
    });
    const result = computeTotals(draft, baseTerr);
    expect(result.subtotal).toBe(140);
    expect(result.tax).toBe(14);
    expect(result.total).toBe(154);
  });
});

describe("formatDate", () => {
  it("formats a valid date string", () => {
    const result = formatDate("2026-03-15");
    expect(result).toBe("Mar 15, 2026");
  });

  it("returns dash for empty string", () => {
    expect(formatDate("")).toBe("—");
  });

  it("returns original string for invalid date", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});

describe("createDefaultDraft", () => {
  it("creates a draft with territory defaults", () => {
    const draft = createDefaultDraft(baseTerr);
    expect(draft.territoryId).toBe("test");
    expect(draft.currency).toBe("USD");
    expect(draft.taxRate).toBe(6);
    expect(draft.lineItems).toHaveLength(1);
  });

  it("uses custom id when provided", () => {
    const draft = createDefaultDraft(baseTerr, "custom-id");
    expect(draft.id).toBe("custom-id");
  });

  it("sets taxRate to 0 when tax is prohibited", () => {
    const terr = { ...baseTerr, taxDisplay: "prohibited" as const };
    const draft = createDefaultDraft(terr);
    expect(draft.taxRate).toBe(0);
  });
});
