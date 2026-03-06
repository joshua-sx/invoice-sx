import { describe, it, expect } from "vitest";
import { validateInvoice, hasFieldError, getFieldError } from "@/lib/validation";
import type { InvoiceDraft, TerritoryConfig } from "@/lib/types";

function makeTerritory(overrides: Partial<TerritoryConfig> = {}): TerritoryConfig {
  return {
    id: "test",
    name: "Test",
    code: "TST",
    currency: "USD",
    currencySymbol: "$",
    taxDisplay: "required",
    taxLabel: "TAX",
    taxDescription: "Test",
    mandatoryFields: [
      "invoiceNumber",
      "issueDate",
      "sellerName",
      "sellerAddress",
      "sellerTaxId",
      "clientName",
      "lineItems",
      "taxBreakdown",
      "paymentInstructions",
    ],
    bankIdentifierLabel: "Account",
    bankOptions: ["Bank A"],
    businessEntityTypes: ["SP"],
    ...overrides,
  };
}

function makeDraft(overrides: Partial<InvoiceDraft> = {}): InvoiceDraft {
  return {
    id: "test",
    territoryId: "test",
    businessName: "Acme",
    businessType: "SP",
    businessTaxId: "123456",
    businessAddress: "123 Main St",
    clientName: "Client Co",
    clientAddress: "456 Oak",
    invoiceNumber: "INV-001",
    issueDate: "2026-01-01",
    dueDate: "",
    currency: "USD",
    bankName: "Bank A",
    bankIdentifier: "12345",
    paymentInstructions: "Wire transfer",
    notes: "",
    taxRate: 10,
    lineItems: [{ id: "1", description: "Service", quantity: 1, unitPrice: 100 }],
    updatedAt: "",
    ...overrides,
  };
}

describe("validateInvoice", () => {
  it("returns no errors for a complete draft", () => {
    const errors = validateInvoice(makeDraft(), makeTerritory());
    expect(errors).toHaveLength(0);
  });

  it("catches missing invoice number", () => {
    const errors = validateInvoice(makeDraft({ invoiceNumber: "" }), makeTerritory());
    expect(hasFieldError(errors, "invoiceNumber")).toBe(true);
  });

  it("catches missing business name (sellerName)", () => {
    const errors = validateInvoice(makeDraft({ businessName: "" }), makeTerritory());
    expect(hasFieldError(errors, "businessName")).toBe(true);
  });

  it("catches missing business address (sellerAddress)", () => {
    const errors = validateInvoice(makeDraft({ businessAddress: "" }), makeTerritory());
    expect(hasFieldError(errors, "businessAddress")).toBe(true);
  });

  it("catches missing tax ID (sellerTaxId)", () => {
    const errors = validateInvoice(makeDraft({ businessTaxId: "" }), makeTerritory());
    expect(hasFieldError(errors, "businessTaxId")).toBe(true);
  });

  it("catches missing client name", () => {
    const errors = validateInvoice(makeDraft({ clientName: "" }), makeTerritory());
    expect(hasFieldError(errors, "clientName")).toBe(true);
  });

  it("catches empty line items", () => {
    const errors = validateInvoice(makeDraft({ lineItems: [] }), makeTerritory());
    expect(hasFieldError(errors, "lineItems")).toBe(true);
  });

  it("catches line items with no description", () => {
    const draft = makeDraft({
      lineItems: [{ id: "1", description: "", quantity: 1, unitPrice: 100 }],
    });
    const errors = validateInvoice(draft, makeTerritory());
    expect(hasFieldError(errors, "lineItems")).toBe(true);
  });

  it("catches line items with zero price", () => {
    const draft = makeDraft({
      lineItems: [{ id: "1", description: "Item", quantity: 1, unitPrice: 0 }],
    });
    const errors = validateInvoice(draft, makeTerritory());
    expect(hasFieldError(errors, "lineItems")).toBe(true);
  });

  it("catches zero tax rate when required", () => {
    const errors = validateInvoice(makeDraft({ taxRate: 0 }), makeTerritory());
    expect(hasFieldError(errors, "taxRate")).toBe(true);
  });

  it("does not require tax when territory is prohibited", () => {
    const terr = makeTerritory({
      taxDisplay: "prohibited",
      mandatoryFields: ["taxBreakdown"],
    });
    const errors = validateInvoice(makeDraft({ taxRate: 0 }), terr);
    expect(hasFieldError(errors, "taxRate")).toBe(false);
  });

  it("only validates fields in mandatoryFields", () => {
    const terr = makeTerritory({ mandatoryFields: ["invoiceNumber"] });
    const errors = validateInvoice(makeDraft({ businessName: "", clientName: "" }), terr);
    expect(errors).toHaveLength(0);
  });
});

describe("getFieldError", () => {
  it("returns the error message for a field", () => {
    const errors = validateInvoice(makeDraft({ invoiceNumber: "" }), makeTerritory());
    expect(getFieldError(errors, "invoiceNumber")).toBe("Invoice number is required");
  });

  it("returns undefined for fields without errors", () => {
    const errors = validateInvoice(makeDraft(), makeTerritory());
    expect(getFieldError(errors, "invoiceNumber")).toBeUndefined();
  });
});
