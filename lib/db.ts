import Dexie, { type EntityTable } from "dexie";
import type { Client, Invoice, InvoiceDraft } from "@/lib/types";

const db = new Dexie("island-invoice") as Dexie & {
  drafts: EntityTable<InvoiceDraft, "id">;
  invoices: EntityTable<Invoice, "id">;
  clients: EntityTable<Client, "id">;
};

db.version(1).stores({
  drafts: "id, territoryId, updatedAt"
});

db.version(2).stores({
  drafts: "id, territoryId, updatedAt",
  invoices: "id, territoryId, status, updatedAt, createdAt",
  clients: "id, name, territoryId, updatedAt"
});

export { db };
