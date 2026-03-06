import type { TerritoryConfig } from "@/lib/types";
import type { InvoiceTotals } from "@/lib/invoice-helpers";
import { formatCurrency } from "@/lib/utils";

export function TotalsSummary({
  totals,
  currency,
  territory,
  taxRate,
}: {
  totals: InvoiceTotals;
  currency: string;
  territory: TerritoryConfig;
  taxRate: number;
}) {
  return (
    <div className="mt-6 flex justify-end">
      <div className="w-56 space-y-1.5 text-sm">
        <div className="flex justify-between text-n-secondary">
          <span>Subtotal</span>
          <span>{formatCurrency(totals.subtotal, currency)}</span>
        </div>
        {totals.shouldShowTax && (
          <div className="flex justify-between text-n-secondary">
            <span>
              {territory.taxLabel} ({taxRate}%)
            </span>
            <span>{formatCurrency(totals.tax, currency)}</span>
          </div>
        )}
        <div className="border-t border-n-border pt-1.5">
          <div className="flex justify-between font-semibold text-n-text">
            <span>Total</span>
            <span>{formatCurrency(totals.total, currency)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
