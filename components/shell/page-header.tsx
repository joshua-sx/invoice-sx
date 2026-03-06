import type { ReactNode } from "react";

export function PageHeader({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between border-b border-n-border bg-white px-4 py-2.5 sm:px-6">
      <h1 className="text-sm font-semibold text-n-text">{title}</h1>
      {children && <div className="flex items-center gap-1.5">{children}</div>}
    </div>
  );
}
