import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="text-n-secondary/50">{icon}</div>
      <p className="mt-3 text-sm font-medium text-n-text">{title}</p>
      {description && <p className="mt-1 text-sm text-n-secondary">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
