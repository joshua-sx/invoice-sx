"use client";

import { useEffect, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Plus, UserPlus } from "lucide-react";
import { db } from "@/lib/db";
import { saveClient } from "@/lib/clients";
import type { Client } from "@/lib/types";

export function ClientPicker({
  clientName,
  clientAddress,
  territoryId,
  onSelect,
  error,
}: {
  clientName: string;
  clientAddress: string;
  territoryId: string;
  onSelect: (name: string, address: string, clientId?: string) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const clients = useLiveQuery(() => db.clients.orderBy("name").toArray(), []);

  const filtered = (clients ?? []).filter(
    (c) => c.name.toLowerCase().includes(query.toLowerCase())
  );

  const showSaveOption = clientName.trim() && !clients?.some(
    (c) => c.name.toLowerCase() === clientName.trim().toLowerCase()
  );

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function handleSelect(client: Client) {
    onSelect(client.name, client.address, client.id);
    setOpen(false);
    setQuery("");
  }

  async function handleSaveNew() {
    if (!clientName.trim()) return;
    await saveClient({
      name: clientName.trim(),
      address: clientAddress,
      territoryId,
    });
  }

  return (
    <div ref={ref} className="relative">
      <input
        ref={inputRef}
        className="notion-input"
        value={clientName}
        onChange={(e) => {
          onSelect(e.target.value, clientAddress);
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          setQuery(clientName);
          setOpen(true);
        }}
        placeholder="Client or company name"
      />
      {error && <p className="mt-0.5 text-xs text-red-500">{error}</p>}

      {open && (filtered.length > 0 || showSaveOption) && (
        <div className="animate-fade-in absolute left-0 top-full z-50 mt-1 w-full rounded-lg border border-n-border bg-white py-1 shadow-lg">
          {filtered.map((client) => (
            <button
              key={client.id}
              className="w-full px-3 py-2 text-left text-sm text-n-text transition hover:bg-n-hover"
              onClick={() => handleSelect(client)}
              type="button"
            >
              <span className="font-medium">{client.name}</span>
              {client.address && (
                <span className="ml-2 text-xs text-n-secondary">{client.address.split("\n")[0]}</span>
              )}
            </button>
          ))}
          {showSaveOption && (
            <button
              className="flex w-full items-center gap-1.5 border-t border-n-border px-3 py-2 text-left text-sm text-n-blue transition hover:bg-blue-50"
              onClick={handleSaveNew}
              type="button"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Save &quot;{clientName.trim()}&quot; as client
            </button>
          )}
        </div>
      )}
    </div>
  );
}
