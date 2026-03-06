import { db } from "@/lib/db";
import type { Client } from "@/lib/types";
import { createId } from "@/lib/utils";

export async function saveClient(
  data: Omit<Client, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<Client> {
  const now = new Date().toISOString();
  const client: Client = {
    ...data,
    id: existingId ?? createId("cli"),
    createdAt: existingId ? ((await db.clients.get(existingId))?.createdAt ?? now) : now,
    updatedAt: now,
  };
  await db.clients.put(client);
  return client;
}

export async function getClient(id: string): Promise<Client | undefined> {
  return db.clients.get(id);
}

export async function getClients(): Promise<Client[]> {
  return db.clients.orderBy("name").toArray();
}

export async function deleteClient(id: string): Promise<void> {
  await db.clients.delete(id);
}

export type ClientStats = {
  invoiceCount: number;
  totalRevenue: number;
  outstanding: number;
};

export async function getClientStats(clientId: string): Promise<ClientStats> {
  const invoices = await db.invoices.where({ clientId }).toArray();
  let totalRevenue = 0;
  let outstanding = 0;
  for (const inv of invoices) {
    const lineTotal = inv.lineItems.reduce(
      (sum, li) => sum + li.quantity * li.unitPrice,
      0
    );
    const tax = inv.taxRate > 0 ? lineTotal * (inv.taxRate / 100) : 0;
    const total = lineTotal + tax;
    if (inv.status === "paid") totalRevenue += total;
    if (inv.status === "sent") outstanding += total;
  }
  return { invoiceCount: invoices.length, totalRevenue, outstanding };
}
