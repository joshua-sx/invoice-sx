import Dexie, { type EntityTable } from "dexie";
import type {
  AppSettings,
  BusinessProfile,
  Client,
  Invoice,
  InvoiceDraft,
  TerritoryRegistration,
} from "@/lib/types";

const db = new Dexie("island-invoice") as Dexie & {
  drafts: EntityTable<InvoiceDraft, "id">;
  invoices: EntityTable<Invoice, "id">;
  clients: EntityTable<Client, "id">;
  profiles: EntityTable<BusinessProfile, "id">;
  territoryRegistrations: EntityTable<TerritoryRegistration, "id">;
  settings: EntityTable<AppSettings, "id">;
};

db.version(1).stores({
  drafts: "id, territoryId, updatedAt",
});

db.version(2).stores({
  drafts: "id, territoryId, updatedAt",
  invoices: "id, territoryId, status, updatedAt, createdAt",
  clients: "id, name, territoryId, updatedAt",
});

db.version(3).stores({
  drafts: "id, territoryId, updatedAt",
  invoices: "id, territoryId, status, clientId, updatedAt, createdAt",
  clients: "id, name, territoryId, updatedAt",
  profiles: "id",
  territoryRegistrations: "id, profileId, territoryId",
  settings: "id",
});

export { db };
