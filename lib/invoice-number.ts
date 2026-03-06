import { db } from "@/lib/db";
import { getTerritoryConfig } from "@/lib/territories";

export async function generateInvoiceNumber(territoryId: string): Promise<string> {
  const territory = getTerritoryConfig(territoryId);
  const year = new Date().getFullYear();
  const prefix = `${territory.code}-${year}-`;

  const existing = await db.invoices
    .where("territoryId")
    .equals(territoryId)
    .toArray();

  let maxSeq = 0;
  for (const inv of existing) {
    if (inv.invoiceNumber.startsWith(prefix)) {
      const seq = parseInt(inv.invoiceNumber.slice(prefix.length), 10);
      if (!isNaN(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(3, "0");
  return `${prefix}${nextSeq}`;
}
