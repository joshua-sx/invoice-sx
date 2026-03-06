import { formatCurrency } from "@/lib/utils";

export function BreakdownChart({
  title,
  items,
  currency,
}: {
  title: string;
  items: { label: string; value: number; count?: number }[];
  currency: string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="rounded-lg border border-n-border p-4">
      <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-n-secondary">
        {title}
      </h3>
      {items.length === 0 && (
        <p className="text-sm text-n-secondary">No data yet</p>
      )}
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="text-n-text">{item.label}</span>
              <span className="font-medium text-n-text">
                {formatCurrency(item.value, currency)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-n-bg">
              <div
                className="h-2 rounded-full bg-n-blue transition-all duration-300"
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
