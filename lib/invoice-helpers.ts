import type { BusinessProfile, InvoiceDraft, TerritoryConfig, TerritoryRegistration } from "@/lib/types";
import { createId } from "@/lib/utils";

export function createDefaultDraft(
  territory: TerritoryConfig,
  id?: string,
  profile?: BusinessProfile,
  registration?: TerritoryRegistration
): InvoiceDraft {
  return {
    id: id ?? createId("inv"),
    territoryId: territory.id,
    businessName: profile?.businessName ?? "",
    businessType: registration?.businessType ?? territory.businessEntityTypes[0] ?? "",
    businessTaxId: registration?.taxId ?? "",
    businessAddress: registration?.address ?? "",
    clientName: "",
    clientAddress: "",
    invoiceNumber: "",
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    currency: territory.currency,
    bankName: registration?.bankName ?? territory.bankOptions[0] ?? "",
    bankIdentifier: registration?.bankIdentifier ?? "",
    paymentInstructions: registration?.paymentInstructions ?? "",
    notes: "",
    taxRate: territory.taxDisplay === "required" ? 6 : 0,
    lineItems: [
      {
        id: createId("line"),
        description: "",
        quantity: 1,
        unitPrice: 0,
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export type InvoiceTotals = {
  subtotal: number;
  tax: number;
  total: number;
  shouldShowTax: boolean;
};

export function computeTotals(draft: InvoiceDraft, territory: TerritoryConfig): InvoiceTotals {
  const subtotal = draft.lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const shouldShowTax = territory.taxDisplay === "required";
  const tax = shouldShowTax ? subtotal * (draft.taxRate / 100) : 0;
  const total = territory.taxDisplay === "prohibited" ? subtotal : subtotal + tax;
  return { subtotal, tax, total, shouldShowTax };
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr + "T12:00:00");
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}
