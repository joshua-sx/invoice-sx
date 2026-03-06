"use client";

import { useCallback, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Trash2 } from "lucide-react";
import { getClient, getClientStats, saveClient, deleteClient } from "@/lib/clients";
import { TERRITORIES } from "@/lib/territories";
import type { Client } from "@/lib/types";
import { PropertyRow } from "@/components/ui/property-row";
import { ClientInvoiceHistory } from "@/components/clients/client-invoice-history";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function ClientEditor({
  clientId,
  onDeleted,
}: {
  clientId: string;
  onDeleted: () => void;
}) {
  const client = useLiveQuery(() => getClient(clientId), [clientId]);
  const stats = useLiveQuery(() => getClientStats(clientId), [clientId]);

  const [form, setForm] = useState<Partial<Client>>({});
  const [initialized, setInitialized] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    if (client) {
      setForm(client);
      setInitialized(true);
    }
  }, [client]);

  // Reset when switching clients
  useEffect(() => {
    setInitialized(false);
  }, [clientId]);

  const persist = useCallback(
    (updates: Partial<Client>) => {
      const merged = { ...form, ...updates };
      setForm(merged);
      saveClient(
        {
          name: merged.name ?? "",
          companyName: merged.companyName,
          address: merged.address ?? "",
          email: merged.email,
          phone: merged.phone,
          taxId: merged.taxId,
          territoryId: merged.territoryId ?? TERRITORIES[0].id,
          defaultCurrency: merged.defaultCurrency,
          notes: merged.notes,
        },
        clientId
      );
    },
    [form, clientId]
  );

  async function handleDelete() {
    await deleteClient(clientId);
    onDeleted();
  }

  if (!initialized || !client) {
    return null;
  }

  const territory = TERRITORIES.find((t) => t.id === client.territoryId);
  const currency = territory?.currency ?? "USD";

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-2xl px-6 py-8">
        {/* Client name as big editable heading */}
        <input
          className="mb-6 w-full border-0 bg-transparent text-2xl font-bold text-n-text outline-none placeholder:text-n-placeholder"
          value={form.name ?? ""}
          onChange={(e) => persist({ name: e.target.value })}
          placeholder="Client name"
        />

        <div className="space-y-0.5">
          <PropertyRow label="Company">
            <input
              className="notion-input"
              placeholder="Company name"
              value={form.companyName ?? ""}
              onChange={(e) => persist({ companyName: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Territory">
            <select
              className="notion-select"
              value={form.territoryId ?? ""}
              onChange={(e) => persist({ territoryId: e.target.value })}
            >
              {TERRITORIES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.code})
                </option>
              ))}
            </select>
          </PropertyRow>

          <PropertyRow label="Email">
            <input
              className="notion-input"
              type="email"
              placeholder="client@example.com"
              value={form.email ?? ""}
              onChange={(e) => persist({ email: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Phone">
            <input
              className="notion-input"
              type="tel"
              placeholder="+1 ..."
              value={form.phone ?? ""}
              onChange={(e) => persist({ phone: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Address">
            <textarea
              className="notion-textarea"
              placeholder="Client address"
              rows={2}
              value={form.address ?? ""}
              onChange={(e) => persist({ address: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Tax ID">
            <input
              className="notion-input"
              placeholder="Tax identification number"
              value={form.taxId ?? ""}
              onChange={(e) => persist({ taxId: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Notes">
            <textarea
              className="notion-textarea"
              placeholder="Notes about this client"
              rows={2}
              value={form.notes ?? ""}
              onChange={(e) => persist({ notes: e.target.value })}
            />
          </PropertyRow>
        </div>

        {/* Invoice History */}
        <div className="mt-10 border-t border-n-border pt-6">
          <ClientInvoiceHistory
            clientId={clientId}
            stats={stats}
            currency={currency}
          />
        </div>

        {/* Delete */}
        <div className="mt-10 border-t border-n-border pt-6">
          <button
            type="button"
            onClick={() => setShowDelete(true)}
            className="flex items-center gap-1.5 rounded px-3 py-1.5 text-sm text-n-red transition-colors hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete client
          </button>
        </div>

        {showDelete && (
          <ConfirmDialog
            title="Delete client?"
            message="This will permanently remove the client record. Invoices linked to this client will not be affected."
            confirmLabel="Delete"
            danger
            onConfirm={handleDelete}
            onCancel={() => setShowDelete(false)}
          />
        )}
      </div>
    </div>
  );
}
