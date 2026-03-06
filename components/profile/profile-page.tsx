"use client";

import { useCallback, useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import type { BusinessProfile } from "@/lib/types";
import { getProfile, saveProfile } from "@/lib/profile";
import { TERRITORIES } from "@/lib/territories";
import { PageHeader } from "@/components/shell/page-header";
import { PropertyRow } from "@/components/ui/property-row";
import { LogoUpload } from "@/components/profile/logo-upload";
import { TerritoryRegistrationForm } from "@/components/profile/territory-registration";

export function ProfilePage() {
  const profile = useLiveQuery(() => getProfile());
  const [form, setForm] = useState<Partial<BusinessProfile>>({});
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (profile && !initialized) {
      setForm(profile);
      setInitialized(true);
    } else if (profile === undefined && !initialized) {
      setForm({ businessName: "", primaryTerritoryId: TERRITORIES[0].id });
    }
  }, [profile, initialized]);

  const persist = useCallback(
    (updates: Partial<BusinessProfile>) => {
      const merged = { ...form, ...updates };
      setForm(merged);
      saveProfile({
        businessName: merged.businessName ?? "",
        businessLogo: merged.businessLogo,
        primaryTerritoryId: merged.primaryTerritoryId ?? TERRITORIES[0].id,
        email: merged.email,
        phone: merged.phone,
        website: merged.website,
      });
    },
    [form]
  );

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Your Business" />
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-8">
          {/* Logo */}
          <div className="mb-8">
            <LogoUpload
              value={form.businessLogo}
              onChange={(v) => persist({ businessLogo: v })}
            />
          </div>

          {/* Business info */}
          <div className="space-y-0.5">
            <PropertyRow label="Business Name">
              <input
                className="notion-input font-medium"
                placeholder="Your business name"
                value={form.businessName ?? ""}
                onChange={(e) => persist({ businessName: e.target.value })}
              />
            </PropertyRow>

            <PropertyRow label="Email">
              <input
                className="notion-input"
                type="email"
                placeholder="business@example.com"
                value={form.email ?? ""}
                onChange={(e) => persist({ email: e.target.value })}
              />
            </PropertyRow>

            <PropertyRow label="Phone">
              <input
                className="notion-input"
                type="tel"
                placeholder="+1 721 ..."
                value={form.phone ?? ""}
                onChange={(e) => persist({ phone: e.target.value })}
              />
            </PropertyRow>

            <PropertyRow label="Website">
              <input
                className="notion-input"
                placeholder="https://..."
                value={form.website ?? ""}
                onChange={(e) => persist({ website: e.target.value })}
              />
            </PropertyRow>

            <PropertyRow label="Primary Territory">
              <select
                className="notion-select"
                value={form.primaryTerritoryId ?? ""}
                onChange={(e) => persist({ primaryTerritoryId: e.target.value })}
              >
                {TERRITORIES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.code})
                  </option>
                ))}
              </select>
            </PropertyRow>
          </div>

          {/* Territory Registrations */}
          <div className="mt-10">
            <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-n-secondary">
              Territory Registrations
            </h2>
            <p className="mb-4 text-xs text-n-secondary">
              Activate territories where you do business. Your details will auto-fill into new invoices.
            </p>
            <div className="space-y-3">
              {TERRITORIES.map((territory) => (
                <TerritoryRegistrationForm
                  key={territory.id}
                  territory={territory}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
