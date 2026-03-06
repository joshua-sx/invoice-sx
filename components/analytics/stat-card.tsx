export function StatCard({
  label,
  value,
  sub,
  color = "text-n-text",
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <div className="rounded-lg border border-n-border p-4">
      <div className="text-xs font-medium uppercase tracking-wider text-n-secondary">
        {label}
      </div>
      <div className={`mt-1 text-2xl font-semibold ${color}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-n-secondary">{sub}</div>}
    </div>
  );
}
