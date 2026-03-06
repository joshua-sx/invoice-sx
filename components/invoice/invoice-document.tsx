import type { InvoiceDraft, TerritoryConfig } from "@/lib/types";
import type { InvoiceTotals } from "@/lib/invoice-helpers";
import { formatDate } from "@/lib/invoice-helpers";
import { formatCurrency } from "@/lib/utils";

export function InvoiceDocument({
  draft,
  territory,
  totals,
}: {
  draft: InvoiceDraft;
  territory: TerritoryConfig;
  totals: InvoiceTotals;
}) {
  return (
    <div className="text-sm text-n-text">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-lg font-bold">{draft.businessName || "Your Business"}</h1>
          {draft.businessType && (
            <p className="mt-0.5 text-xs text-n-secondary">{draft.businessType}</p>
          )}
          {draft.businessTaxId && (
            <p className="mt-0.5 text-xs text-n-secondary">Tax ID: {draft.businessTaxId}</p>
          )}
          {draft.businessAddress && (
            <p className="mt-1 whitespace-pre-line text-n-secondary">{draft.businessAddress}</p>
          )}
        </div>
        <div className="flex-shrink-0 text-right">
          <h2 className="text-2xl font-bold">Invoice</h2>
          <p className="mt-1 text-n-secondary">{draft.invoiceNumber || "—"}</p>
        </div>
      </div>

      {/* Bill To + Dates */}
      <div className="mt-8 grid grid-cols-2 gap-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-n-secondary">
            Bill to
          </p>
          <p className="mt-1.5 font-medium">{draft.clientName || "—"}</p>
          {draft.clientAddress && (
            <p className="mt-0.5 whitespace-pre-line text-n-secondary">{draft.clientAddress}</p>
          )}
        </div>
        <div className="text-right">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-n-secondary">
              Issue date
            </p>
            <p className="mt-1">{formatDate(draft.issueDate)}</p>
          </div>
          {draft.dueDate && (
            <div className="mt-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-n-secondary">
                Due date
              </p>
              <p className="mt-1">{formatDate(draft.dueDate)}</p>
            </div>
          )}
        </div>
      </div>

      {/* Line Items */}
      <table className="mt-8 w-full">
        <thead>
          <tr className="border-b border-n-border text-left text-[10px] font-semibold uppercase tracking-wider text-n-secondary">
            <th className="pb-2 pr-3">Description</th>
            <th className="w-12 pb-2 pr-3 text-center">Qty</th>
            <th className="w-20 pb-2 pr-3 text-right">Rate</th>
            <th className="w-20 pb-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {draft.lineItems.map((item) => (
            <tr key={item.id} className="border-b border-n-border/50">
              <td className="py-2.5 pr-3">{item.description || "—"}</td>
              <td className="py-2.5 pr-3 text-center text-n-secondary">{item.quantity}</td>
              <td className="py-2.5 pr-3 text-right text-n-secondary">
                {formatCurrency(item.unitPrice, draft.currency)}
              </td>
              <td className="py-2.5 text-right font-medium">
                {formatCurrency(item.quantity * item.unitPrice, draft.currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="mt-4 flex justify-end">
        <div className="w-48 space-y-1 text-sm">
          <div className="flex justify-between text-n-secondary">
            <span>Subtotal</span>
            <span>{formatCurrency(totals.subtotal, draft.currency)}</span>
          </div>
          {totals.shouldShowTax && (
            <div className="flex justify-between text-n-secondary">
              <span>
                {territory.taxLabel} ({draft.taxRate}%)
              </span>
              <span>{formatCurrency(totals.tax, draft.currency)}</span>
            </div>
          )}
          <div className="border-t border-n-border pt-1">
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatCurrency(totals.total, draft.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment */}
      {(draft.bankName || draft.bankIdentifier || draft.paymentInstructions) && (
        <div className="mt-8 rounded-md bg-n-bg p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-n-secondary">
            Payment
          </p>
          {draft.bankName && (
            <p className="mt-2">
              {draft.bankName}
              {draft.bankIdentifier ? ` · ${draft.bankIdentifier}` : ""}
            </p>
          )}
          {draft.paymentInstructions && (
            <p className="mt-1 text-n-secondary">{draft.paymentInstructions}</p>
          )}
        </div>
      )}

      {/* Notes */}
      {draft.notes && (
        <div className="mt-4 border-t border-n-border pt-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-n-secondary">
            Notes
          </p>
          <p className="mt-2 text-n-secondary">{draft.notes}</p>
        </div>
      )}
    </div>
  );
}
