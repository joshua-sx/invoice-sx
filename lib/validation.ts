import type { InvoiceDraft, TerritoryConfig, ValidationError } from "@/lib/types";

const FIELD_MAP: Record<string, { field: keyof InvoiceDraft; label: string }> = {
  invoiceNumber: { field: "invoiceNumber", label: "Invoice number" },
  issueDate: { field: "issueDate", label: "Issue date" },
  sellerName: { field: "businessName", label: "Business name" },
  sellerAddress: { field: "businessAddress", label: "Business address" },
  sellerTaxId: { field: "businessTaxId", label: "Tax ID" },
  clientName: { field: "clientName", label: "Client name" },
  paymentInstructions: { field: "paymentInstructions", label: "Payment instructions" },
};

export function validateInvoice(
  draft: InvoiceDraft,
  territory: TerritoryConfig
): ValidationError[] {
  const errors: ValidationError[] = [];

  for (const mandatory of territory.mandatoryFields) {
    if (mandatory === "lineItems") {
      if (draft.lineItems.length === 0) {
        errors.push({ field: "lineItems", message: "At least one line item is required" });
      } else {
        const hasInvalid = draft.lineItems.some(
          (item) => !item.description.trim() || item.unitPrice <= 0
        );
        if (hasInvalid) {
          errors.push({
            field: "lineItems",
            message: "All items need a description and a rate greater than 0",
          });
        }
      }
      continue;
    }

    if (mandatory === "taxBreakdown") {
      if (territory.taxDisplay === "required" && draft.taxRate <= 0) {
        errors.push({ field: "taxRate", message: `${territory.taxLabel} rate is required` });
      }
      continue;
    }

    const mapping = FIELD_MAP[mandatory];
    if (!mapping) continue;

    const value = draft[mapping.field];
    if (typeof value === "string" && !value.trim()) {
      errors.push({ field: mapping.field, message: `${mapping.label} is required` });
    }
  }

  return errors;
}

export function hasFieldError(errors: ValidationError[], field: string): boolean {
  return errors.some((e) => e.field === field);
}

export function getFieldError(errors: ValidationError[], field: string): string | undefined {
  return errors.find((e) => e.field === field)?.message;
}
