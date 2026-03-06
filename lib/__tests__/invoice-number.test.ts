import { describe, it, expect, beforeEach } from "vitest";
import "fake-indexeddb/auto";
import { db } from "@/lib/db";
import { generateInvoiceNumber } from "@/lib/invoice-number";

beforeEach(async () => {
  await db.invoices.clear();
});

describe("generateInvoiceNumber", () => {
  it("generates first number for a territory", async () => {
    const number = await generateInvoiceNumber("sint-maarten");
    const year = new Date().getFullYear();
    expect(number).toBe(`SXM-${year}-001`);
  });

  it("increments after existing invoices", async () => {
    const year = new Date().getFullYear();
    await db.invoices.put({
      id: "inv-1",
      territoryId: "sint-maarten",
      invoiceNumber: `SXM-${year}-003`,
      businessName: "",
      businessType: "",
      businessTaxId: "",
      businessAddress: "",
      clientName: "",
      clientAddress: "",
      issueDate: "",
      dueDate: "",
      currency: "XCG",
      bankName: "",
      bankIdentifier: "",
      paymentInstructions: "",
      notes: "",
      taxRate: 0,
      lineItems: [],
      updatedAt: "",
      status: "draft",
      createdAt: "",
    });

    const number = await generateInvoiceNumber("sint-maarten");
    expect(number).toBe(`SXM-${year}-004`);
  });

  it("uses correct territory code", async () => {
    const number = await generateInvoiceNumber("curacao");
    const year = new Date().getFullYear();
    expect(number).toBe(`CUW-${year}-001`);
  });
});
