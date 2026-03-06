"use client";

import { Search, X } from "lucide-react";

export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-n-secondary" />
      <input
        className="w-full rounded-md border border-n-border bg-white py-1.5 pl-8 pr-8 text-sm text-n-text outline-none transition placeholder:text-n-placeholder focus:border-n-blue/30 focus:ring-1 focus:ring-n-blue/20"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-n-secondary transition hover:text-n-text"
          onClick={() => onChange("")}
          type="button"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
