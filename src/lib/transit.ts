import { Tile } from '@/types/game';

export const TRANSIT = {
  stationRadius: 8,          // tiles a rider will travel to reach a station
  bigCityPopulation: 10000,  // traffic problems are at their worst from here up
  trafficSmog: 15,           // environment points lost in a big city with no transit
  happinessBonus: 8,         // happiness gained with everyone near a station
  noTransitUnhappiness: 5,   // happiness lost in a big city with no transit
  tollRelief: 0.5,           // share of toll frustration removed with everyone near a station
};

/** Share of residents (0-1) who live within reach of a working rail or subway station. */
export function getTransitCoverage(grid: Tile[][]): number {
  const stations: { x: number; y: number }[] = [];
  const homes: { x: number; y: number; residents: number }[] = [];

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const b = grid[y][x].building;
      if (b.population > 0) homes.push({ x, y, residents: b.population });
      if (
        (b.type === 'rail_station' || b.type === 'subway_station') &&
        b.powered && !b.abandoned &&
        (b.constructionProgress === undefined || b.constructionProgress >= 100)
      ) {
        stations.push({ x, y });
      }
    }
  }

  const reach = TRANSIT.stationRadius ** 2;
  let total = 0;
  let covered = 0;
  for (const home of homes) {
    total += home.residents;
    if (stations.some(s => (s.x - home.x) ** 2 + (s.y - home.y) ** 2 <= reach)) covered += home.residents;
  }
  return total > 0 ? covered / total : 0;
}

/** How transit (or the lack of it) moves the city's environment and happiness scores. */
export function getTransitEffects(coverage: number, population: number) {
  const traffic = Math.min(1, population / TRANSIT.bigCityPopulation) * (1 - coverage);
  return {
    environment: -TRANSIT.trafficSmog * traffic,
    happiness: TRANSIT.happinessBonus * coverage - TRANSIT.noTransitUnhappiness * traffic,
  };
}
