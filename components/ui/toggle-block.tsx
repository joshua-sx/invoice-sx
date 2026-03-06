"use client";

import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function ToggleBlock({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="mt-4">
      <button
        className="flex w-full items-center gap-1 rounded px-1 py-1.5 text-left text-sm transition hover:bg-n-hover"
        onClick={onToggle}
        type="button"
      >
        <ChevronRight
          className={cn(
            "h-3.5 w-3.5 text-n-secondary transition-transform duration-150",
            open && "rotate-90"
          )}
        />
        <span className="font-medium text-n-text">{title}</span>
      </button>
      {open && <div className="ml-[22px] mt-2">{children}</div>}
    </div>
  );
}
