"use client";

import { useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { FileText, Plus } from "lucide-react";
import { db } from "@/lib/db";
import type { Invoice, InvoiceStatus } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { computeTotals } from "@/lib/invoice-helpers";
import { getTerritoryConfig } from "@/lib/territories";
import { cn } from "@/lib/utils";
import { SearchInput } from "@/components/ui/search-input";

const STATUS_STYLES: Record<InvoiceStatus, string> = {
  draft: "bg-gray-100 text-gray-600",
  sent: "bg-blue-50 text-blue-600",
  paid: "bg-green-50 text-green-600",
};

const STATUS_FILTERS: (InvoiceStatus | "all")[] = ["all", "draft", "sent", "paid"];

export function InvoiceList({
  selectedId,
  onSelect,
  onNew,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "all">("all");
  const invoices = useLiveQuery(() => db.invoices.orderBy("updatedAt").reverse().toArray(), []);

  const filtered = useMemo(() => {
    if (!invoices) return [];
    return invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.clientName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [invoices, search, statusFilter]);

  return (
    <div className="flex h-full flex-col border-r border-n-border bg-n-bg/30">
      <div className="flex items-center justify-between border-b border-n-border px-3 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-n-secondary">
          Invoices
        </span>
        <button
          className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-n-blue transition hover:bg-blue-50"
          onClick={onNew}
          type="button"
        >
          <Plus className="h-3 w-3" />
          New
        </button>
      </div>

      {/* Search + filter */}
      <div className="border-b border-n-border px-3 py-2 space-y-2">
        <SearchInput value={search} onChange={setSearch} placeholder="Search invoices..." />
        <div className="flex gap-1">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={cn(
                "rounded px-2 py-0.5 text-[11px] font-medium capitalize transition",
                statusFilter === s
                  ? "bg-n-text text-white"
                  : "text-n-secondary hover:bg-n-hover"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {!invoices || invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <FileText className="h-8 w-8 text-n-secondary/50" />
            <p className="mt-2 text-sm text-n-secondary">No invoices yet</p>
            <button
              className="mt-3 rounded-md bg-n-text px-3 py-1.5 text-xs font-medium text-white transition hover:bg-black"
              onClick={onNew}
              type="button"
            >
              Create your first invoice
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-n-secondary">No matches</p>
        ) : (
          <div className="py-1">
            {filtered.map((inv) => (
              <InvoiceRow
                key={inv.id}
                invoice={inv}
                selected={inv.id === selectedId}
                onSelect={() => onSelect(inv.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InvoiceRow({
  invoice,
  selected,
  onSelect,
}: {
  invoice: Invoice;
  selected: boolean;
  onSelect: () => void;
}) {
  const territory = getTerritoryConfig(invoice.territoryId);
  const totals = computeTotals(invoice, territory);

  return (
    <button
      className={cn(
        "w-full px-3 py-2.5 text-left transition",
        selected ? "bg-blue-50" : "hover:bg-n-hover"
      )}
      onClick={onSelect}
      type="button"
    >
      <div className="flex items-center justify-between">
        <span className="truncate text-sm font-medium text-n-text">
          {invoice.invoiceNumber || "Untitled"}
        </span>
        <span
          className={cn(
            "ml-2 flex-shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium capitalize",
            STATUS_STYLES[invoice.status]
          )}
        >
          {invoice.status}
        </span>
      </div>
      <div className="mt-0.5 flex items-center justify-between text-xs text-n-secondary">
        <span className="truncate">{invoice.clientName || "No client"}</span>
        <span className="ml-2 flex-shrink-0">
          {formatCurrency(totals.total, invoice.currency)}
        </span>
      </div>
    </button>
  );
}
