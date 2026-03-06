"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { SearchInput } from "@/components/ui/search-input";
import { useState } from "react";

export function ClientList({
  selectedId,
  onSelect,
  onNew,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  const [search, setSearch] = useState("");
  const clients = useLiveQuery(() => db.clients.orderBy("name").toArray(), []);

  const filtered = (clients ?? []).filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.companyName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full w-64 flex-shrink-0 flex-col border-r border-n-border bg-white">
      <div className="flex items-center gap-2 border-b border-n-border px-3 py-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search clients..."
        />
        <button
          type="button"
          onClick={onNew}
          className="flex-shrink-0 rounded p-1.5 text-n-secondary transition-colors hover:bg-n-hover hover:text-n-text"
          title="New client"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-n-secondary">
            {search ? "No matches" : "No clients yet"}
          </p>
        )}
        {filtered.map((client) => (
          <button
            key={client.id}
            type="button"
            onClick={() => onSelect(client.id)}
            className={cn(
              "w-full px-3 py-2.5 text-left transition-colors hover:bg-n-hover",
              selectedId === client.id && "bg-n-hover"
            )}
          >
            <div className="truncate text-sm font-medium text-n-text">
              {client.name}
            </div>
            {client.companyName && (
              <div className="truncate text-xs text-n-secondary">
                {client.companyName}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
