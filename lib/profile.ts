import { db } from "@/lib/db";
import type { BusinessProfile, TerritoryRegistration } from "@/lib/types";

const DEFAULT_PROFILE_ID = "default";

export async function getProfile(): Promise<BusinessProfile | undefined> {
  return db.profiles.get(DEFAULT_PROFILE_ID);
}

export async function saveProfile(
  data: Omit<BusinessProfile, "id" | "createdAt" | "updatedAt">
): Promise<BusinessProfile> {
  const now = new Date().toISOString();
  const existing = await db.profiles.get(DEFAULT_PROFILE_ID);
  const profile: BusinessProfile = {
    ...data,
    id: DEFAULT_PROFILE_ID,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  await db.profiles.put(profile);
  return profile;
}

export async function getRegistration(
  territoryId: string
): Promise<TerritoryRegistration | undefined> {
  return db.territoryRegistrations
    .where({ profileId: DEFAULT_PROFILE_ID, territoryId })
    .first();
}

export async function saveRegistration(
  data: Omit<TerritoryRegistration, "id" | "profileId" | "createdAt" | "updatedAt">
): Promise<TerritoryRegistration> {
  const now = new Date().toISOString();
  const regId = `reg-${data.territoryId}`;
  const existing = await db.territoryRegistrations.get(regId);
  const registration: TerritoryRegistration = {
    ...data,
    id: regId,
    profileId: DEFAULT_PROFILE_ID,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  await db.territoryRegistrations.put(registration);
  return registration;
}

export async function getActiveRegistrations(): Promise<TerritoryRegistration[]> {
  const all = await db.territoryRegistrations
    .where({ profileId: DEFAULT_PROFILE_ID })
    .toArray();
  return all.filter((r) => r.isActive);
}
