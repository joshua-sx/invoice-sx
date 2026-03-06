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

export async function getClients(): Promise<Client[]> {
  return db.clients.orderBy("name").toArray();
}

export async function deleteClient(id: string): Promise<void> {
  await db.clients.delete(id);
}
