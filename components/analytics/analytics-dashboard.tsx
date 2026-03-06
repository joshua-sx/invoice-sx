"use client";

import { useState, useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { TERRITORIES } from "@/lib/territories";
import {
  filterByPeriod,
  getRevenueByMonth,
  getRevenueByTerritory,
  getRevenueByClient,
  getTaxSummary,
  getOutstandingSummary,
  getStatusBreakdown,
  type PeriodFilter,
} from "@/lib/analytics";
import { formatCurrency } from "@/lib/utils";
import { PageHeader } from "@/components/shell/page-header";
import { StatCard } from "@/components/analytics/stat-card";
import { BreakdownChart } from "@/components/analytics/breakdown-chart";

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "month", label: "This Month" },
  { value: "quarter", label: "This Quarter" },
  { value: "year", label: "This Year" },
  { value: "all", label: "All Time" },
];

export function AnalyticsDashboard() {
  const [period, setPeriod] = useState<PeriodFilter>("year");
  const allInvoices = useLiveQuery(() => db.invoices.toArray(), []);

  const invoices = useMemo(
    () => filterByPeriod(allInvoices ?? [], period),
    [allInvoices, period]
  );

  const revenue = useMemo(() => getRevenueByMonth(invoices), [invoices]);
  const byTerritory = useMemo(
    () => getRevenueByTerritory(invoices, TERRITORIES),
    [invoices]
  );
  const byClient = useMemo(() => getRevenueByClient(invoices), [invoices]);
  const taxSummary = useMemo(
    () => getTaxSummary(invoices, TERRITORIES),
    [invoices]
  );
  const outstanding = useMemo(() => getOutstandingSummary(invoices), [invoices]);
  const status = useMemo(() => getStatusBreakdown(invoices), [invoices]);

  // Determine primary currency from most-used territory
  const primaryCurrency = byTerritory[0]
    ? (TERRITORIES.find((t) => t.name === byTerritory[0].territory)?.currency ?? "USD")
    : "USD";

  const revenueMax = Math.max(...revenue.map((r) => r.revenue), 1);

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Analytics">
        <select
          className="notion-select w-auto"
          value={period}
          onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
        >
          {PERIOD_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </PageHeader>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl px-6 py-8">
          {/* Status summary cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              label="Total Revenue"
              value={formatCurrency(status.paidTotal, primaryCurrency)}
              sub={`${status.paid} paid`}
              color="text-n-green"
            />
            <StatCard
              label="Outstanding"
              value={formatCurrency(outstanding.total, primaryCurrency)}
              sub={`${outstanding.count} sent`}
              color="text-n-yellow"
            />
            <StatCard
              label="Overdue"
              value={formatCurrency(outstanding.overdueTotal, primaryCurrency)}
              sub={`${outstanding.overdueCount} overdue`}
              color="text-n-red"
            />
            <StatCard
              label="Drafts"
              value={formatCurrency(status.draftTotal, primaryCurrency)}
              sub={`${status.draft} drafts`}
            />
          </div>

          {/* Revenue over time - CSS bar chart */}
          {revenue.length > 0 && (
            <div className="mt-8 rounded-lg border border-n-border p-4">
              <h3 className="mb-4 text-xs font-medium uppercase tracking-wider text-n-secondary">
                Revenue Over Time
              </h3>
              <div className="flex items-end gap-1" style={{ height: 120 }}>
                {revenue.map((point) => (
                  <div
                    key={point.label}
                    className="group relative flex-1"
                    style={{ height: "100%" }}
                  >
                    <div
                      className="absolute bottom-0 w-full rounded-t bg-n-blue/80 transition-all hover:bg-n-blue"
                      style={{
                        height: `${(point.revenue / revenueMax) * 100}%`,
                        minHeight: point.revenue > 0 ? 4 : 0,
                      }}
                    />
                    <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-n-text px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {point.label}: {formatCurrency(point.revenue, primaryCurrency)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-1 flex gap-1">
                {revenue.map((point) => (
                  <div
                    key={point.label}
                    className="flex-1 text-center text-[9px] text-n-secondary"
                  >
                    {point.label.slice(5)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Breakdowns */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <BreakdownChart
              title="By Territory"
              items={byTerritory.map((t) => ({
                label: t.territory,
                value: t.revenue,
                count: t.count,
              }))}
              currency={primaryCurrency}
            />
            <BreakdownChart
              title="By Client"
              items={byClient.slice(0, 8).map((c) => ({
                label: c.client,
                value: c.revenue,
                count: c.count,
              }))}
              currency={primaryCurrency}
            />
          </div>

          {/* Tax summary */}
          {taxSummary.length > 0 && (
            <div className="mt-8 rounded-lg border border-n-border p-4">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-n-secondary">
                Tax Summary
              </h3>
              <div className="space-y-2">
                {taxSummary.map((entry) => (
                  <div
                    key={entry.territory}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-n-secondary">
                      {entry.taxLabel} ({entry.territory})
                    </span>
                    <span className="font-medium text-n-text">
                      {formatCurrency(entry.taxCollected, primaryCurrency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
