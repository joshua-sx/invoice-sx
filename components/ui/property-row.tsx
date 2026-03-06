import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PropertyRow({
  label,
  children,
  compact = false,
  error,
}: {
  label: string;
  children: ReactNode;
  compact?: boolean;
  error?: string;
}) {
  return (
    <div className={cn("flex items-start", compact ? "gap-3" : "py-1.5")}>
      <div className="w-[120px] flex-shrink-0 pt-[7px] text-sm text-n-secondary">{label}</div>
      <div className="min-w-0 flex-1">
        {children}
        {error && <p className="mt-0.5 text-xs text-red-500">{error}</p>}
      </div>
    </div>
  );
}
