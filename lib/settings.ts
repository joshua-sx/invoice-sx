import { db } from "@/lib/db";
import type { AppSettings } from "@/lib/types";

const DEFAULT_SETTINGS_ID = "default";

const DEFAULTS: Omit<AppSettings, "id" | "createdAt" | "updatedAt"> = {
  defaultDueDateDays: 30,
  dateFormat: "us",
};

/** Read-only — safe for useLiveQuery */
export function getSettingsOrNull(): Promise<AppSettings | undefined> {
  return db.settings.get(DEFAULT_SETTINGS_ID);
}

/** Ensures defaults exist (call outside useLiveQuery) */
export async function ensureSettings(): Promise<AppSettings> {
  const existing = await db.settings.get(DEFAULT_SETTINGS_ID);
  if (existing) return existing;
  const now = new Date().toISOString();
  const settings: AppSettings = {
    ...DEFAULTS,
    id: DEFAULT_SETTINGS_ID,
    createdAt: now,
    updatedAt: now,
  };
  await db.settings.put(settings);
  return settings;
}

export async function saveSettings(
  data: Partial<Omit<AppSettings, "id" | "createdAt" | "updatedAt">>
): Promise<AppSettings> {
  const current = await ensureSettings();
  const updated: AppSettings = {
    ...current,
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await db.settings.put(updated);
  return updated;
}
