import { GameState, Tile } from '@/types/game';

// An airline may pick the city as a hub. Being well placed and well connected counts for
// more than being big, the way Atlanta out-draws far larger cities.
export const HUB = {
  airportIncome: 2.5,        // times the hub airport's normal income
  demand: { residential: 8, commercial: 12, industrial: 8 },
  spawnBoost: 0.2,
  smog: 8,
  crime: 6,
  minScore: 0.35,
  offerChance: 0.6,          // monthly chance is this times the score squared
  leaveBelow: 0.25,
  leaveChance: 0.25,         // monthly, once the city has slipped below that
  askAgainAfter: 12,         // months to wait after saying no, or after losing a hub
};

const AIRLINES = ['Skyline Air', 'Meridian Airways', 'Northwind Airlines', 'Bluebird Air'];

export type AirlineHub = {
  status: 'none' | 'offered' | 'active' | 'left';
  airline: string;
  wait: number; // months before the next offer
};

const working = ({ building }: Tile) =>
  building.powered && !building.abandoned && !building.onFire &&
  (building.constructionProgress === undefined || building.constructionProgress >= 100);

/** The city's biggest open airport, if it has one. */
function findAirport(grid: Tile[][]) {
  let best: { x: number; y: number; level: number } | null = null;
  grid.forEach((row, y) => row.forEach((tile, x) => {
    if (tile.building.type === 'airport' && working(tile) && (!best || tile.building.level > best.level)) {
      best = { x, y, level: tile.building.level };
    }
  }));
  return best as { x: number; y: number; level: number } | null;
}

type HubCity = Pick<GameState, 'grid' | 'adjacentCities' | 'stats' | 'taxRate' | 'debt'>;

/** 0 to 1: how attractive the city is to an airline. Null without an open airport. */
export function getHubScore(city: HubCity): number | null {
  const airport = findAirport(city.grid);
  if (!airport) return null;

  // Steps from a tile to the airport's 4x4 footprint
  const distance = (x: number, y: number) =>
    Math.max(airport.x - x, 0, x - (airport.x + 3)) + Math.max(airport.y - y, 0, y - (airport.y + 3));

  let rail = false;
  let turnpike = false;
  let seaport = false;
  city.grid.forEach((row, y) => row.forEach((tile, x) => {
    const type = tile.building.type;
    if ((type === 'rail_station' || type === 'subway_station') && working(tile) && distance(x, y) <= 8) rail = true;
    if (tile.isTurnpike && distance(x, y) <= 3) turnpike = true;
    if ((type === 'marina_docks_small' || type === 'pier_large') && working(tile)) seaport = true;
  }));

  const neighbors = city.adjacentCities.filter(c => c.connected).length;
  return (
    Math.min(1, neighbors / 3) * 0.3 +          // where the city sits
    (rail ? 0.15 : 0) + (turnpike ? 0.1 : 0) + (seaport ? 0.05 : 0) +
    (city.stats.safety / 100) * 0.1 +
    (city.taxRate <= 9 ? 0.1 : 0) +
    ((city.debt ?? 0) <= 0 ? 0.05 : 0) +
    Math.min(1, city.stats.population / 100000) * 0.1 +
    ((airport.level - 1) / 4) * 0.05
  );
}

/** Run once a month: make an offer, or lose a hub that no longer works. */
export function advanceHub(hub: AirlineHub | undefined, city: HubCity): AirlineHub {
  const current = hub ?? { status: 'none' as const, airline: '', wait: 0 };
  const score = getHubScore(city);

  if (current.status === 'active') {
    if (score === null || (score < HUB.leaveBelow && Math.random() < HUB.leaveChance)) {
      return { ...current, status: 'left', wait: HUB.askAgainAfter };
    }
    return current;
  }
  if (current.wait > 0) return { ...current, wait: current.wait - 1 };
  // An unanswered offer stays on the table while the airport is open
  if (current.status === 'offered') return score === null ? { ...current, status: 'none' } : current;

  if (score !== null && score >= HUB.minScore && Math.random() < HUB.offerChance * score * score) {
    return { status: 'offered', airline: AIRLINES[Math.floor(Math.random() * AIRLINES.length)], wait: 0 };
  }
  return current;
}
