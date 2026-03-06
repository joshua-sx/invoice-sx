import { db } from "@/lib/db";

export async function exportAllData(): Promise<string> {
  const [drafts, invoices, clients, profiles, territoryRegistrations, settings] =
    await Promise.all([
      db.drafts.toArray(),
      db.invoices.toArray(),
      db.clients.toArray(),
      db.profiles.toArray(),
      db.territoryRegistrations.toArray(),
      db.settings.toArray(),
    ]);

  return JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), drafts, invoices, clients, profiles, territoryRegistrations, settings },
    null,
    2
  );
}

export async function importAllData(jsonStr: string): Promise<{ imported: number }> {
  const data = JSON.parse(jsonStr);
  if (!data || typeof data !== "object" || data.version !== 1) {
    throw new Error("Invalid backup file format");
  }

  let imported = 0;

  await db.transaction(
    "rw",
    [db.drafts, db.invoices, db.clients, db.profiles, db.territoryRegistrations, db.settings],
    async () => {
      if (Array.isArray(data.drafts)) {
        await db.drafts.bulkPut(data.drafts);
        imported += data.drafts.length;
      }
      if (Array.isArray(data.invoices)) {
        await db.invoices.bulkPut(data.invoices);
        imported += data.invoices.length;
      }
      if (Array.isArray(data.clients)) {
        await db.clients.bulkPut(data.clients);
        imported += data.clients.length;
      }
      if (Array.isArray(data.profiles)) {
        await db.profiles.bulkPut(data.profiles);
        imported += data.profiles.length;
      }
      if (Array.isArray(data.territoryRegistrations)) {
        await db.territoryRegistrations.bulkPut(data.territoryRegistrations);
        imported += data.territoryRegistrations.length;
      }
      if (Array.isArray(data.settings)) {
        await db.settings.bulkPut(data.settings);
        imported += data.settings.length;
      }
    }
  );

  return { imported };
}

export async function clearAllData(): Promise<void> {
  await Promise.all([
    db.drafts.clear(),
    db.invoices.clear(),
    db.clients.clear(),
    db.profiles.clear(),
    db.territoryRegistrations.clear(),
    db.settings.clear(),
  ]);
}

export async function getStorageEstimate(): Promise<string> {
  if (navigator?.storage?.estimate) {
    const est = await navigator.storage.estimate();
    const usedMB = ((est.usage ?? 0) / (1024 * 1024)).toFixed(1);
    return `${usedMB} MB`;
  }
  return "Unknown";
}
