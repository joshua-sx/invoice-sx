"use client";

import { useCallback, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import type { TerritoryConfig, TerritoryRegistration } from "@/lib/types";
import { getRegistration, saveRegistration } from "@/lib/profile";
import { PropertyRow } from "@/components/ui/property-row";

export function TerritoryRegistrationForm({
  territory,
}: {
  territory: TerritoryConfig;
}) {
  const registration = useLiveQuery(
    () => getRegistration(territory.id),
    [territory.id]
  );

  const [form, setForm] = useState<Partial<TerritoryRegistration>>({});
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (registration) {
      setForm(registration);
      setActive(registration.isActive);
    } else {
      setForm({
        territoryId: territory.id,
        businessType: territory.businessEntityTypes[0] ?? "",
        taxId: "",
        address: "",
        bankName: territory.bankOptions[0] ?? "",
        bankIdentifier: "",
        paymentInstructions: "",
        isActive: false,
      });
      setActive(false);
    }
  }, [registration, territory]);

  const persist = useCallback(
    (updates: Partial<TerritoryRegistration>) => {
      const merged = { ...form, ...updates };
      setForm(merged);
      saveRegistration({
        territoryId: territory.id,
        businessType: merged.businessType ?? "",
        taxId: merged.taxId ?? "",
        address: merged.address ?? "",
        bankName: merged.bankName ?? "",
        bankIdentifier: merged.bankIdentifier ?? "",
        paymentInstructions: merged.paymentInstructions ?? "",
        isActive: merged.isActive ?? false,
      });
    },
    [form, territory.id]
  );

  const handleToggle = useCallback(() => {
    const next = !active;
    setActive(next);
    persist({ isActive: next });
  }, [active, persist]);

  return (
    <div className="rounded-lg border border-n-border">
      <button
        type="button"
        onClick={handleToggle}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-n-hover"
      >
        <div
          className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
            active
              ? "border-n-blue bg-n-blue"
              : "border-n-secondary"
          }`}
        >
          {active && (
            <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
        <span className="text-sm font-medium text-n-text">
          {territory.name}
        </span>
        <span className="ml-auto text-xs text-n-secondary">
          {territory.currency}
        </span>
      </button>

      {active && (
        <div className="border-t border-n-border px-4 py-3 animate-fade-up">
          <PropertyRow label="Entity Type">
            <select
              className="notion-select"
              value={form.businessType ?? ""}
              onChange={(e) => persist({ businessType: e.target.value })}
            >
              {territory.businessEntityTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </PropertyRow>

          <PropertyRow label="Tax ID">
            <input
              className="notion-input"
              placeholder={`${territory.taxLabel} number`}
              value={form.taxId ?? ""}
              onChange={(e) => persist({ taxId: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Address">
            <textarea
              className="notion-textarea"
              placeholder="Business address"
              rows={2}
              value={form.address ?? ""}
              onChange={(e) => persist({ address: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Bank">
            <select
              className="notion-select"
              value={form.bankName ?? ""}
              onChange={(e) => persist({ bankName: e.target.value })}
            >
              {territory.bankOptions.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </PropertyRow>

          <PropertyRow label={territory.bankIdentifierLabel}>
            <input
              className="notion-input"
              placeholder={territory.bankIdentifierLabel}
              value={form.bankIdentifier ?? ""}
              onChange={(e) => persist({ bankIdentifier: e.target.value })}
            />
          </PropertyRow>

          <PropertyRow label="Payment Notes">
            <textarea
              className="notion-textarea"
              placeholder="Additional payment instructions"
              rows={2}
              value={form.paymentInstructions ?? ""}
              onChange={(e) => persist({ paymentInstructions: e.target.value })}
            />
          </PropertyRow>
        </div>
      )}
    </div>
  );
}
