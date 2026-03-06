"use client";

import { useState } from "react";
import type { InvoiceDraft, InvoiceLineItem, TerritoryConfig, ValidationError } from "@/lib/types";
import type { InvoiceTotals } from "@/lib/invoice-helpers";
import { createId } from "@/lib/utils";
import { getFieldError } from "@/lib/validation";
import { PropertyRow } from "@/components/ui/property-row";
import { ToggleBlock } from "@/components/ui/toggle-block";
import { SectionHeading } from "@/components/ui/section-heading";
import { LineItemsTable } from "@/components/invoice/line-items-table";
import { TotalsSummary } from "@/components/invoice/totals-summary";
import { ClientPicker } from "@/components/invoice/client-picker";

export function InvoiceEditor({
  draft,
  territory,
  totals,
  errors,
  onUpdate,
  onCommit,
}: {
  draft: InvoiceDraft;
  territory: TerritoryConfig;
  totals: InvoiceTotals;
  errors: ValidationError[];
  onUpdate: <K extends keyof InvoiceDraft>(field: K, value: InvoiceDraft[K]) => void;
  onCommit: (updater: (current: InvoiceDraft) => InvoiceDraft) => void;
}) {
  const [sections, setSections] = useState({
    business: false,
    payment: false,
    notes: false,
  });

  function toggleSection(key: keyof typeof sections) {
    setSections((s) => ({ ...s, [key]: !s[key] }));
  }

  function updateLineItem(lineId: string, patch: Partial<InvoiceLineItem>) {
    onCommit((current) => ({
      ...current,
      lineItems: current.lineItems.map((item) =>
        item.id === lineId ? { ...item, ...patch } : item
      ),
    }));
  }

  function addLineItem() {
    onCommit((current) => ({
      ...current,
      lineItems: [
        ...current.lineItems,
        { id: createId("line"), description: "", quantity: 1, unitPrice: 0 },
      ],
    }));
  }

  function removeLineItem(lineId: string) {
    onCommit((current) => ({
      ...current,
      lineItems: current.lineItems.filter((item) => item.id !== lineId),
    }));
  }

  return (
    <main className="mx-auto max-w-[860px] px-4 pb-24 pt-10 sm:px-16">
      {/* Title */}
      <input
        className="w-full border-0 bg-transparent text-[32px] font-bold leading-tight text-n-text outline-none placeholder:text-n-placeholder sm:text-[40px]"
        value={draft.businessName}
        onChange={(e) => onUpdate("businessName", e.target.value)}
        placeholder="Business name"
      />
      {getFieldError(errors, "businessName") && (
        <p className="mt-0.5 text-xs text-red-500">{getFieldError(errors, "businessName")}</p>
      )}

      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-n-secondary">
        <span>{territory.name}</span>
        <span className="text-n-border">·</span>
        <span>{draft.currency}</span>
      </div>

      {/* Properties */}
      <div className="mt-8 divide-y divide-n-border border-y border-n-border">
        <PropertyRow label="Invoice #" error={getFieldError(errors, "invoiceNumber")}>
          <input
            className="notion-input"
            value={draft.invoiceNumber}
            onChange={(e) => onUpdate("invoiceNumber", e.target.value)}
            placeholder="INV-0001"
          />
        </PropertyRow>
        <PropertyRow label="Issue date" error={getFieldError(errors, "issueDate")}>
          <input
            className="notion-input"
            type="date"
            value={draft.issueDate}
            onChange={(e) => onUpdate("issueDate", e.target.value)}
          />
        </PropertyRow>
        <PropertyRow label="Due date">
          <input
            className="notion-input"
            type="date"
            value={draft.dueDate}
            onChange={(e) => onUpdate("dueDate", e.target.value)}
          />
        </PropertyRow>
        {territory.taxDisplay === "required" && (
          <PropertyRow label={`${territory.taxLabel} rate`} error={getFieldError(errors, "taxRate")}>
            <div className="flex items-center gap-1">
              <input
                className="notion-input w-20"
                type="number"
                min="0"
                step="0.01"
                value={draft.taxRate}
                onChange={(e) => onUpdate("taxRate", Number(e.target.value || 0))}
              />
              <span className="text-sm text-n-secondary">%</span>
            </div>
          </PropertyRow>
        )}
      </div>

      {/* Your Business */}
      <ToggleBlock title="Your business" open={sections.business} onToggle={() => toggleSection("business")}>
        <div className="space-y-1">
          <PropertyRow label="Entity type" compact>
            <select
              className="notion-select"
              value={draft.businessType}
              onChange={(e) => onUpdate("businessType", e.target.value)}
            >
              {territory.businessEntityTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </PropertyRow>
          <PropertyRow label="Tax ID" compact error={getFieldError(errors, "businessTaxId")}>
            <input
              className="notion-input"
              value={draft.businessTaxId}
              onChange={(e) => onUpdate("businessTaxId", e.target.value)}
              placeholder="Tax identification number"
            />
          </PropertyRow>
          <PropertyRow label="Address" compact error={getFieldError(errors, "businessAddress")}>
            <textarea
              className="notion-textarea"
              value={draft.businessAddress}
              onChange={(e) => onUpdate("businessAddress", e.target.value)}
              placeholder="Business address"
            />
          </PropertyRow>
        </div>
      </ToggleBlock>

      {/* Bill To */}
      <div className="mt-8">
        <SectionHeading>Bill to</SectionHeading>
        <div className="mt-3 space-y-1">
          <PropertyRow label="Client" compact>
            <ClientPicker
              clientName={draft.clientName}
              clientAddress={draft.clientAddress}
              territoryId={draft.territoryId}
              onSelect={(name, address, clientId) => {
                onCommit((current) => ({
                  ...current,
                  clientName: name,
                  clientAddress: address,
                  ...(clientId ? { clientId } : {}),
                }));
              }}
              error={getFieldError(errors, "clientName")}
            />
          </PropertyRow>
          <PropertyRow label="Address" compact>
            <textarea
              className="notion-textarea"
              value={draft.clientAddress}
              onChange={(e) => onUpdate("clientAddress", e.target.value)}
              placeholder="Client address"
            />
          </PropertyRow>
        </div>
      </div>

      <hr className="mt-8 border-n-border" />

      {/* Line Items */}
      <LineItemsTable
        lineItems={draft.lineItems}
        currency={draft.currency}
        onUpdate={updateLineItem}
        onAdd={addLineItem}
        onRemove={removeLineItem}
        error={getFieldError(errors, "lineItems")}
      />

      {/* Totals */}
      <TotalsSummary
        totals={totals}
        currency={draft.currency}
        territory={territory}
        taxRate={draft.taxRate}
      />

      <hr className="mt-8 border-n-border" />

      {/* Payment */}
      <ToggleBlock title="Payment" open={sections.payment} onToggle={() => toggleSection("payment")}>
        <div className="space-y-1">
          <PropertyRow label="Bank" compact>
            <select
              className="notion-select"
              value={draft.bankName}
              onChange={(e) => onUpdate("bankName", e.target.value)}
            >
              {territory.bankOptions.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
          </PropertyRow>
          <PropertyRow label={territory.bankIdentifierLabel} compact>
            <input
              className="notion-input"
              value={draft.bankIdentifier}
              onChange={(e) => onUpdate("bankIdentifier", e.target.value)}
              placeholder={territory.bankIdentifierLabel}
            />
          </PropertyRow>
          <PropertyRow label="Instructions" compact error={getFieldError(errors, "paymentInstructions")}>
            <textarea
              className="notion-textarea"
              value={draft.paymentInstructions}
              onChange={(e) => onUpdate("paymentInstructions", e.target.value)}
              placeholder="Payment instructions"
            />
          </PropertyRow>
        </div>
      </ToggleBlock>

      {/* Notes */}
      <ToggleBlock title="Notes" open={sections.notes} onToggle={() => toggleSection("notes")}>
        <textarea
          className="notion-textarea"
          value={draft.notes}
          onChange={(e) => onUpdate("notes", e.target.value)}
          placeholder="Add a note…"
        />
      </ToggleBlock>

      {/* Territory context */}
      <div className="mt-10 rounded-lg border border-n-border bg-n-bg/50 px-4 py-3">
        <p className="text-xs leading-relaxed text-n-secondary">
          <span className="font-medium text-n-text">{territory.name}</span>
          {" — "}
          {territory.taxDescription}
        </p>
      </div>
    </main>
  );
}
