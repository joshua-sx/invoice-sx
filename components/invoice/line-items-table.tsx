"use client";

import { Plus, Trash2 } from "lucide-react";
import type { InvoiceLineItem } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";

export function LineItemsTable({
  lineItems,
  currency,
  onUpdate,
  onAdd,
  onRemove,
  error,
}: {
  lineItems: InvoiceLineItem[];
  currency: string;
  onUpdate: (lineId: string, patch: Partial<InvoiceLineItem>) => void;
  onAdd: () => void;
  onRemove: (lineId: string) => void;
  error?: string;
}) {
  return (
    <div className="mt-6">
      <SectionHeading>Items</SectionHeading>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[480px]">
          <thead>
            <tr className="border-b border-n-border text-left">
              <th className="pb-2 pr-3 text-xs font-medium text-n-secondary">Description</th>
              <th className="w-[72px] pb-2 pr-3 text-xs font-medium text-n-secondary">Qty</th>
              <th className="w-[100px] pb-2 pr-3 text-xs font-medium text-n-secondary">Rate</th>
              <th className="w-[100px] pb-2 text-right text-xs font-medium text-n-secondary">
                Amount
              </th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody>
            {lineItems.map((item) => (
              <tr
                key={item.id}
                className="group border-b border-n-border/50 transition-colors hover:bg-n-bg/50"
              >
                <td className="py-0.5 pr-3">
                  <input
                    className="notion-input"
                    value={item.description}
                    onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                    placeholder="Item description"
                  />
                </td>
                <td className="py-0.5 pr-3">
                  <input
                    className="notion-input"
                    type="number"
                    min="0"
                    step="1"
                    value={item.quantity}
                    onChange={(e) => onUpdate(item.id, { quantity: Number(e.target.value || 0) })}
                  />
                </td>
                <td className="py-0.5 pr-3">
                  <input
                    className="notion-input"
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => onUpdate(item.id, { unitPrice: Number(e.target.value || 0) })}
                  />
                </td>
                <td className="py-1.5 text-right text-sm text-n-text">
                  {formatCurrency(item.quantity * item.unitPrice, currency)}
                </td>
                <td className="py-0.5 pl-1">
                  {lineItems.length > 1 && (
                    <button
                      className="rounded p-1 opacity-0 transition group-hover:opacity-100 hover:bg-red-50"
                      onClick={() => onRemove(item.id)}
                      type="button"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-n-secondary hover:text-red-500" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        className="mt-2 flex items-center gap-1 rounded px-1.5 py-1 text-sm text-n-secondary transition hover:bg-n-hover hover:text-n-text"
        onClick={onAdd}
        type="button"
      >
        <Plus className="h-3.5 w-3.5" />
        New item
      </button>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
