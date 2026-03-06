import aruba from "@/data/territories/aruba.json";
import bonaire from "@/data/territories/bonaire.json";
import curacao from "@/data/territories/curacao.json";
import saba from "@/data/territories/saba.json";
import sintEustatius from "@/data/territories/sint-eustatius.json";
import sintMaarten from "@/data/territories/sint-maarten.json";
import type { TerritoryConfig } from "@/lib/types";

export const TERRITORIES: TerritoryConfig[] = [
  sintMaarten as TerritoryConfig,
  curacao as TerritoryConfig,
  aruba as TerritoryConfig,
  bonaire as TerritoryConfig,
  sintEustatius as TerritoryConfig,
  saba as TerritoryConfig
];

export const DEFAULT_TERRITORY = TERRITORIES[0];

export function getTerritoryConfig(territoryId: string) {
  return TERRITORIES.find((territory) => territory.id === territoryId) ?? DEFAULT_TERRITORY;
}
