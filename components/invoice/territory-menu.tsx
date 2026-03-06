"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TerritoryConfig } from "@/lib/types";

export function TerritoryMenu({
  territories,
  selectedId,
  onChange,
}: {
  territories: TerritoryConfig[];
  selectedId: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  const selected = territories.find((t) => t.id === selectedId);

  return (
    <div ref={ref} className="relative">
      <button
        className="flex items-center gap-1 rounded px-1.5 py-1 text-sm text-n-secondary transition hover:bg-n-hover"
        onClick={() => setOpen(!open)}
        type="button"
      >
        {selected?.name ?? "Select territory"}
        <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <div className="animate-fade-in absolute left-0 top-full z-50 mt-1 w-56 rounded-lg border border-n-border bg-white py-1 shadow-lg">
          <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-n-secondary">
            Territory
          </div>
          {territories.map((t) => (
            <button
              key={t.id}
              className={cn(
                "flex w-full items-center justify-between px-3 py-2 text-left text-sm transition",
                t.id === selectedId
                  ? "bg-blue-50 font-medium text-n-blue"
                  : "text-n-text hover:bg-n-hover"
              )}
              onClick={() => {
                onChange(t.id);
                setOpen(false);
              }}
              type="button"
            >
              <span>{t.name}</span>
              <span className="text-xs text-n-secondary">{t.currency}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
