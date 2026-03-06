"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/invoice-helpers";
import { formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import type { ClientStats } from "@/lib/clients";

export function ClientInvoiceHistory({
  clientId,
  stats,
  currency,
}: {
  clientId: string;
  stats: ClientStats | undefined;
  currency: string;
}) {
  const invoices = useLiveQuery(
    () => db.invoices.where({ clientId }).reverse().sortBy("createdAt"),
    [clientId]
  );

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-n-secondary">
        Invoices
      </h3>

      {(!invoices || invoices.length === 0) && (
        <p className="text-sm text-n-secondary">No invoices yet</p>
      )}

      {invoices && invoices.length > 0 && (
        <>
          <div className="space-y-1">
            {invoices.map((inv) => {
              const lineTotal = inv.lineItems.reduce(
                (s, li) => s + li.quantity * li.unitPrice,
                0
              );
              const tax = inv.taxRate > 0 ? lineTotal * (inv.taxRate / 100) : 0;
              const total = lineTotal + tax;
              return (
                <div
                  key={inv.id}
                  className="flex items-center gap-3 rounded px-2 py-1.5 text-sm hover:bg-n-hover"
                >
                  <span className="font-mono text-xs text-n-secondary">
                    {inv.invoiceNumber}
                  </span>
                  <span className="flex-1 text-n-text">
                    {formatCurrency(total, inv.currency)}
                  </span>
                  <StatusBadge status={inv.status} />
                  <span className="text-xs text-n-secondary">
                    {formatDate(inv.createdAt.slice(0, 10))}
                  </span>
                </div>
              );
            })}
          </div>

          {stats && (
            <div className="mt-4 flex gap-6 border-t border-n-border pt-3">
              <div>
                <div className="text-xs text-n-secondary">Total Revenue</div>
                <div className="text-sm font-medium text-n-green">
                  {formatCurrency(stats.totalRevenue, currency)}
                </div>
              </div>
              <div>
                <div className="text-xs text-n-secondary">Outstanding</div>
                <div className="text-sm font-medium text-n-yellow">
                  {formatCurrency(stats.outstanding, currency)}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
