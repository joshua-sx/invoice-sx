"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Download, Upload, Trash2 } from "lucide-react";
import { getSettingsOrNull, ensureSettings, saveSettings } from "@/lib/settings";
import { exportAllData, importAllData, clearAllData, getStorageEstimate } from "@/lib/export-import";
import type { AppSettings } from "@/lib/types";
import { PageHeader } from "@/components/shell/page-header";
import { PropertyRow } from "@/components/ui/property-row";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

const DUE_DATE_OPTIONS = [
  { value: 7, label: "Net 7" },
  { value: 14, label: "Net 14" },
  { value: 15, label: "Net 15" },
  { value: 30, label: "Net 30" },
  { value: 45, label: "Net 45" },
  { value: 60, label: "Net 60" },
];

export function SettingsPage() {
  const settings = useLiveQuery(() => getSettingsOrNull());
  const [form, setForm] = useState<Partial<AppSettings>>({});
  const [initialized, setInitialized] = useState(false);
  const [storageSize, setStorageSize] = useState("...");
  const [showClear, setShowClear] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Create defaults on first mount (outside liveQuery)
  useEffect(() => {
    ensureSettings();
    getStorageEstimate().then(setStorageSize);
  }, []);

  useEffect(() => {
    if (settings && !initialized) {
      setForm(settings);
      setInitialized(true);
    }
  }, [settings, initialized]);

  const persist = useCallback(
    (updates: Partial<AppSettings>) => {
      const merged = { ...form, ...updates };
      setForm(merged);
      saveSettings(updates);
    },
    [form]
  );

  async function handleExport() {
    const json = await exportAllData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `island-invoice-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Data exported");
  }

  async function handleImport(file: File) {
    try {
      const text = await file.text();
      const { imported } = await importAllData(text);
      toast(`Imported ${imported} records`);
    } catch {
      toast("Invalid backup file", "error");
    }
  }

  async function handleClear() {
    await clearAllData();
    setShowClear(false);
    setInitialized(false);
    toast("All data cleared");
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Settings" />
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-8">
          {/* Invoice Defaults */}
          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-n-secondary">
              Invoice Defaults
            </h2>
            <div className="space-y-0.5">
              <PropertyRow label="Number Prefix">
                <input
                  className="notion-input"
                  placeholder="e.g. INV or leave empty for territory code"
                  value={form.invoicePrefix ?? ""}
                  onChange={(e) => persist({ invoicePrefix: e.target.value || undefined })}
                />
              </PropertyRow>

              <PropertyRow label="Start From">
                <input
                  className="notion-input"
                  type="number"
                  min={1}
                  placeholder="1"
                  value={form.invoiceStartNumber ?? ""}
                  onChange={(e) =>
                    persist({
                      invoiceStartNumber: e.target.value
                        ? parseInt(e.target.value, 10)
                        : undefined,
                    })
                  }
                />
              </PropertyRow>

              <PropertyRow label="Due Date">
                <select
                  className="notion-select"
                  value={form.defaultDueDateDays ?? 30}
                  onChange={(e) =>
                    persist({ defaultDueDateDays: parseInt(e.target.value, 10) })
                  }
                >
                  {DUE_DATE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </PropertyRow>

              <PropertyRow label="Default Notes">
                <textarea
                  className="notion-textarea"
                  placeholder="Default notes for new invoices"
                  rows={3}
                  value={form.defaultNotes ?? ""}
                  onChange={(e) => persist({ defaultNotes: e.target.value || undefined })}
                />
              </PropertyRow>
            </div>
          </section>

          {/* Display */}
          <section className="mt-10 border-t border-n-border pt-8">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-n-secondary">
              Display
            </h2>
            <PropertyRow label="Date Format">
              <select
                className="notion-select"
                value={form.dateFormat ?? "us"}
                onChange={(e) =>
                  persist({ dateFormat: e.target.value as "us" | "eu" | "iso" })
                }
              >
                <option value="us">US (Mar 6, 2026)</option>
                <option value="eu">EU (6 Mar 2026)</option>
                <option value="iso">ISO (2026-03-06)</option>
              </select>
            </PropertyRow>
          </section>

          {/* Data */}
          <section className="mt-10 border-t border-n-border pt-8">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-n-secondary">
              Data
            </h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center gap-1.5 rounded-md border border-n-border px-3 py-1.5 text-sm text-n-text transition hover:bg-n-hover"
              >
                <Download className="h-3.5 w-3.5" />
                Export All Data
              </button>

              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className="flex items-center gap-1.5 rounded-md border border-n-border px-3 py-1.5 text-sm text-n-text transition hover:bg-n-hover"
              >
                <Upload className="h-3.5 w-3.5" />
                Import Data
              </button>
              <input
                ref={importRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImport(file);
                  e.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={() => setShowClear(true)}
                className="flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-sm text-n-red transition hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear All Data
              </button>
            </div>
          </section>

          {/* About */}
          <section className="mt-10 border-t border-n-border pt-8">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-n-secondary">
              About
            </h2>
            <div className="space-y-1 text-sm text-n-secondary">
              <p>Island Invoice v0.2.0</p>
              <p>Storage used: {storageSize}</p>
            </div>
          </section>
        </div>
      </div>

      {showClear && (
        <ConfirmDialog
          title="Clear all data?"
          message="This will permanently delete all invoices, clients, drafts, and settings. This action cannot be undone."
          confirmLabel="Clear everything"
          danger
          onConfirm={handleClear}
          onCancel={() => setShowClear(false)}
        />
      )}
    </div>
  );
}
