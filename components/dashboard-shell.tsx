"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Eye, Printer, Trash2, Check, Send } from "lucide-react";
import { db } from "@/lib/db";
import { getTerritoryConfig, TERRITORIES, DEFAULT_TERRITORY } from "@/lib/territories";
import { createDefaultDraft, computeTotals } from "@/lib/invoice-helpers";
import { generateInvoiceNumber } from "@/lib/invoice-number";
import { validateInvoice } from "@/lib/validation";
import { createId } from "@/lib/utils";
import type { Invoice, InvoiceDraft, InvoiceStatus, ValidationError } from "@/lib/types";
import { TerritoryMenu } from "@/components/invoice/territory-menu";
import { InvoiceEditor } from "@/components/invoice/invoice-editor";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { PreviewPanel } from "@/components/invoice/preview-panel";
import { InvoiceList } from "@/components/invoice/invoice-list";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function DashboardShell() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Invoice | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showList, setShowList] = useState(true);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const { toast } = useToast();

  const invoices = useLiveQuery(() => db.invoices.orderBy("updatedAt").reverse().toArray(), []);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKeyboard(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "s") {
        e.preventDefault();
        if (draft) toast("Saved automatically");
      }
      if (mod && e.key === "p") {
        e.preventDefault();
        window.print();
      }
    }
    document.addEventListener("keydown", handleKeyboard);
    return () => document.removeEventListener("keydown", handleKeyboard);
  }, [draft, toast]);

  // Load selected invoice
  useEffect(() => {
    if (!selectedId) {
      setDraft(null);
      return;
    }
    db.invoices.get(selectedId).then((inv) => {
      if (inv) setDraft(inv);
    });
  }, [selectedId]);

  // Auto-select first invoice on load
  useEffect(() => {
    if (selectedId || !invoices) return;
    if (invoices.length > 0) {
      setSelectedId(invoices[0].id);
    }
  }, [invoices, selectedId]);

  const territory = useMemo(
    () => getTerritoryConfig(draft?.territoryId ?? DEFAULT_TERRITORY.id),
    [draft?.territoryId]
  );

  const totals = useMemo(
    () => (draft ? computeTotals(draft, territory) : { subtotal: 0, tax: 0, total: 0, shouldShowTax: false }),
    [draft, territory]
  );

  const commitDraft = useCallback(
    (updater: (current: InvoiceDraft) => InvoiceDraft) => {
      setDraft((current) => {
        if (!current) return current;
        const updated = { ...updater(current), updatedAt: new Date().toISOString() } as Invoice;
        void db.invoices.put(updated);
        return updated;
      });
      setErrors([]);
    },
    []
  );

  const updateDraft = useCallback(
    <K extends keyof InvoiceDraft>(field: K, value: InvoiceDraft[K]) => {
      commitDraft((current) => ({ ...current, [field]: value }));
    },
    [commitDraft]
  );

  function updateTerritory(territoryId: string) {
    const next = getTerritoryConfig(territoryId);
    commitDraft((current) => ({
      ...current,
      territoryId: next.id,
      currency: next.currency,
      businessType: next.businessEntityTypes.includes(current.businessType)
        ? current.businessType
        : (next.businessEntityTypes[0] ?? ""),
      bankName: next.bankOptions.includes(current.bankName)
        ? current.bankName
        : (next.bankOptions[0] ?? ""),
      taxRate: next.taxDisplay === "required" ? current.taxRate || 6 : 0,
    }));
  }

  async function handleNew() {
    const id = createId("inv");
    const number = await generateInvoiceNumber(DEFAULT_TERRITORY.id);
    const now = new Date().toISOString();
    const newInvoice: Invoice = {
      ...createDefaultDraft(DEFAULT_TERRITORY, id),
      invoiceNumber: number,
      status: "draft",
      createdAt: now,
    };
    await db.invoices.put(newInvoice);
    setSelectedId(id);
    setErrors([]);
    toast("Invoice created");
  }

  function handleStatusChange(status: InvoiceStatus) {
    if (!draft) return;

    if (status === "sent") {
      const validationErrors = validateInvoice(draft, territory);
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        toast("Please fix the highlighted fields", "error");
        return;
      }
    }

    const updates: Partial<Invoice> = { status };
    if (status === "sent") updates.sentAt = new Date().toISOString();
    if (status === "paid") updates.paidAt = new Date().toISOString();

    commitDraft((current) => ({ ...current, ...updates }));
    toast(`Invoice marked as ${status}`);
  }

  async function handleDelete() {
    if (!draft || !confirm("Delete this invoice?")) return;
    await db.invoices.delete(draft.id);
    setSelectedId(null);
    setDraft(null);
    toast("Invoice deleted");
  }

  return (
    <>
      {/* Print-only invoice */}
      {draft && (
        <div className="hidden print:block">
          <InvoiceDocument draft={draft} territory={territory} totals={totals} />
        </div>
      )}

      {/* Screen UI */}
      <div className="flex h-screen flex-col print:hidden">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-n-border bg-white/95 backdrop-blur-sm">
          <div className="flex items-center justify-between px-4 py-2.5">
            <div className="flex items-center gap-2">
              <button
                className="text-sm font-semibold text-n-text sm:hidden"
                onClick={() => setShowList(!showList)}
                type="button"
              >
                SXM Invoice
              </button>
              <span className="hidden text-sm font-semibold text-n-text sm:inline">
                SXM Invoice
              </span>
              {draft && (
                <>
                  <span className="text-n-border">·</span>
                  <TerritoryMenu
                    territories={TERRITORIES}
                    selectedId={draft.territoryId}
                    onChange={updateTerritory}
                  />
                </>
              )}
            </div>
            {draft && (
              <div className="flex items-center gap-1.5">
                {draft.status === "draft" && (
                  <button
                    className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-n-text transition hover:bg-n-hover"
                    onClick={() => handleStatusChange("sent")}
                    type="button"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Mark Sent</span>
                  </button>
                )}
                {draft.status === "sent" && (
                  <button
                    className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-green-600 transition hover:bg-green-50"
                    onClick={() => handleStatusChange("paid")}
                    type="button"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Mark Paid</span>
                  </button>
                )}
                <button
                  className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-n-text transition hover:bg-n-hover"
                  onClick={() => setShowPreview(true)}
                  type="button"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Preview</span>
                </button>
                <button
                  className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-red-500 transition hover:bg-red-50"
                  onClick={handleDelete}
                  type="button"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  className="flex items-center gap-1.5 rounded-md bg-n-text px-3 py-1.5 text-sm font-medium text-white transition hover:bg-black"
                  onClick={() => window.print()}
                  type="button"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div
            className={cn(
              "w-64 flex-shrink-0 overflow-hidden transition-all sm:block",
              showList ? "block" : "hidden"
            )}
          >
            <InvoiceList
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id);
                setErrors([]);
                setShowList(false);
              }}
              onNew={handleNew}
            />
          </div>

          {/* Editor */}
          <div className="flex-1 overflow-y-auto">
            {draft ? (
              <InvoiceEditor
                draft={draft}
                territory={territory}
                totals={totals}
                errors={errors}
                onUpdate={updateDraft}
                onCommit={commitDraft}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="text-center">
                  <p className="text-sm text-n-secondary">
                    {invoices && invoices.length > 0
                      ? "Select an invoice from the sidebar"
                      : "Create your first invoice to get started"}
                  </p>
                  <button
                    className="mt-3 rounded-md bg-n-text px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
                    onClick={handleNew}
                    type="button"
                  >
                    New Invoice
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Preview */}
        {showPreview && draft && (
          <PreviewPanel
            draft={draft}
            territory={territory}
            totals={totals}
            onClose={() => setShowPreview(false)}
          />
        )}
      </div>
    </>
  );
}
