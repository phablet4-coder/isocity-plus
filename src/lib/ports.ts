import { BuildingType, Tile } from '@/types/game';
import { HUB } from './hub';

// Airports and marinas can be upgraded in place. Bigger ones earn and grow more, and risk more.
export const PORTS = {
  maxLevel: 5,
  revenuePerLevel: 0.5,     // level 5 earns three times a level 1
  airport: {
    // Peak population needed for levels 1-5. Each step is roughly double, after the way real
    // airports go from regional field to major hub, squeezed to fit the game's city sizes.
    unlock: [12000, 25000, 45000, 70000, 100000],
    upkeep: [0, 0, 800, 1800, 3200, 5000], // monthly, by level
    upgradeCost: 100000,    // times the current level
    demand: 3,              // homes and shops, per level
    spawnBoost: 0.12,       // faster building in those zones, per level
    smog: 3,                // environment points per level above 1
    crime: 2.5,             // safety points per level above 1
  },
  marina: {
    unlock: [2000, 8000, 18000, 35000, 60000],
    upkeep: [0, 0, 300, 700, 1200, 1900],
    upgradeCost: 20000,
    demand: 2.5,            // homes and industry, per level
    spawnBoost: 0.08,
    smog: 1.5,
    crime: 1.5,
  },
  maxSmog: 25,
  maxCrime: 20,
  policeRelief: 0.75,       // share of port crime removed by full police coverage
  fireRiskPerLevel: 2,      // each level above 1 adds this many times the normal chance of fire
};

export type PortKind = 'airport' | 'marina';

export function getPortKind(type: BuildingType): PortKind | null {
  if (type === 'airport') return 'airport';
  if (type === 'marina_docks_small') return 'marina';
  return null;
}

const clampLevel = (level: number) => Math.max(1, Math.min(PORTS.maxLevel, level));

/** How many times a level 1 port's income this one earns. */
export const portEarnings = (type: BuildingType, level: number) =>
  getPortKind(type) ? 1 + PORTS.revenuePerLevel * (clampLevel(level) - 1) : 1;

export const portFireRisk = (type: BuildingType, level: number) =>
  getPortKind(type) ? 1 + PORTS.fireRiskPerLevel * (clampLevel(level) - 1) : 1;

export const portUpgradeCost = (kind: PortKind, level: number) => PORTS[kind].upgradeCost * level;

/** Monthly upkeep for one port. It is owed even when the port is closed. */
export function portUpkeep(type: BuildingType, level: number) {
  const kind = getPortKind(type);
  return kind ? PORTS[kind].upkeep[clampLevel(level)] : 0;
}

/** City-wide effects of every working airport and marina. */
export function getPortEffects(grid: Tile[][], police?: number[][], hub = false) {
  const best = { airport: 0, marina: 0 };
  let smog = 0;
  let crime = 0;
  let extraLevels = 0;

  grid.forEach((row, y) => row.forEach(({ building }, x) => {
    const kind = getPortKind(building.type);
    if (
      !kind || !building.powered || building.abandoned || building.onFire ||
      (building.constructionProgress !== undefined && building.constructionProgress < 100)
    ) return;
    const level = clampLevel(building.level);
    const extra = level - 1;
    best[kind] = Math.max(best[kind], level);
    extraLevels += extra;
    smog += PORTS[kind].smog * extra;
    crime += PORTS[kind].crime * extra * (1 - PORTS.policeRelief * Math.min(1, (police?.[y]?.[x] ?? 0) / 100));
  }));

  // Growth follows the biggest port of each kind, so spamming small ones doesn't stack
  const air = best.airport;
  const sea = best.marina;
  // An airline hub adds its own growth and its own trouble on top
  const isHub = hub && air > 0;
  const boost = isHub ? HUB.spawnBoost : 0;

  return {
    extraLevels: extraLevels + (isHub ? 4 : 0),
    smog: Math.min(PORTS.maxSmog, smog) + (isHub ? HUB.smog : 0),
    crime: Math.min(PORTS.maxCrime, crime) + (isHub ? HUB.crime : 0),
    demand: {
      residential: PORTS.airport.demand * air + PORTS.marina.demand * sea + (isHub ? HUB.demand.residential : 0),
      commercial: PORTS.airport.demand * air + (isHub ? HUB.demand.commercial : 0),
      industrial: PORTS.marina.demand * sea + (isHub ? HUB.demand.industrial : 0),
    },
    spawnBoost: {
      residential: 1 + PORTS.airport.spawnBoost * air + PORTS.marina.spawnBoost * sea + boost,
      commercial: 1 + PORTS.airport.spawnBoost * air + boost,
      industrial: 1 + PORTS.marina.spawnBoost * sea + boost,
    },
  };
}
