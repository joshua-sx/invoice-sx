"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Printer, X } from "lucide-react";
import type { InvoiceDraft, TerritoryConfig } from "@/lib/types";
import type { InvoiceTotals } from "@/lib/invoice-helpers";
import { InvoiceDocument } from "@/components/invoice/invoice-document";
import { generatePdf, sanitizeFilename } from "@/lib/pdf";

export function PreviewPanel({
  draft,
  territory,
  totals,
  onClose,
}: {
  draft: InvoiceDraft;
  territory: TerritoryConfig;
  totals: InvoiceTotals;
  onClose: () => void;
}) {
  const docRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleDownload = useCallback(async () => {
    if (!docRef.current || downloading) return;
    setDownloading(true);
    try {
      const parts = [draft.invoiceNumber, draft.clientName].filter(Boolean);
      const filename = parts.length > 0
        ? `${sanitizeFilename(parts.join("_"))}.pdf`
        : "invoice.pdf";
      await generatePdf(docRef.current, filename);
    } finally {
      setDownloading(false);
    }
  }, [draft.invoiceNumber, draft.clientName, downloading]);

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true">
      <div
        className="animate-fade-in flex-1 bg-black/15 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="animate-slide-in w-full max-w-[520px] overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-n-border bg-white px-5 py-3">
          <span className="text-sm font-medium text-n-text">Preview</span>
          <div className="flex items-center gap-2">
            <button
              className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-n-text transition hover:bg-n-hover"
              onClick={handleDownload}
              disabled={downloading}
              type="button"
            >
              <Download className="h-3.5 w-3.5" />
              {downloading ? "Exporting…" : "PDF"}
            </button>
            <button
              className="flex items-center gap-1.5 rounded-md bg-n-text px-3 py-1.5 text-sm font-medium text-white transition hover:bg-black"
              onClick={() => window.print()}
              type="button"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              className="rounded-md p-1.5 text-n-secondary transition hover:bg-n-hover hover:text-n-text"
              onClick={onClose}
              type="button"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div ref={docRef} className="rounded-lg border border-n-border bg-white p-8">
            <InvoiceDocument draft={draft} territory={territory} totals={totals} />
          </div>
        </div>
      </div>
    </div>
  );
}
