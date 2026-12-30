import { BuildingType, Tile } from '@/types/game';

export const TURNPIKE = {
  minRate: 1,
  maxRate: 5,
  defaultRate: 2,
  perResident: 0.04,         // monthly income per resident at $1, with enough turnpike to go round
  minFullTiles: 20,
  residentsPerTile: 200,     // a bigger city can fill a longer turnpike
  driversLostPerDollar: 0.12,
  unhappinessPerDollar: 2,   // for every dollar above the minimum

  hubReach: 3,               // how close a route must pass to an airport or marina
  minRoute: 10,              // shorter pieces don't count as going anywhere
  randomTrafficShare: 0.4,   // drivers on a turnpike to nowhere, compared with a useful one
  randomUnhappiness: 5,
  routeDemand: 10,           // shops and industry gained by a useful route, lost to a random one
  priceIndustryLoss: 25,     // industry demand lost at the top price
  priceShopGain: 15,         // shop demand gained at the top price

  denseReach: 3,             // how far a turnpike tile looks for towers, offices and malls
  denseCrowd: 200,           // people plus jobs in those that make the tile worth driving to
  noisePerShare: 40,         // happiness lost, times the share of residents living right beside it
  maxNoise: 8,
};

// Footprint widths, matching BUILDING_SIZES in the simulation
const DENSE_SIZES: Partial<Record<BuildingType, number>> = {
  apartment_low: 2,
  apartment_high: 2,
  office_low: 2,
  office_high: 2,
  mall: 3,
};

const HUB_SIZES: Partial<Record<BuildingType, number>> = {
  airport: 4,
  marina_docks_small: 2,
  pier_large: 1,
};

const isTurnpikeTile = (tile: Tile | undefined) =>
  !!tile?.isTurnpike && (tile.building.type === 'road' || tile.building.type === 'bridge');

type Spot = { x: number; y: number; size: number };

/** Steps from a tile to the nearest edge of a building. */
const stepsTo = (x: number, y: number, b: Spot) =>
  Math.max(b.x - x, 0, x - (b.x + b.size - 1)) + Math.max(b.y - y, 0, y - (b.y + b.size - 1));

/** Share of all residents whose building touches the turnpike. */
function shareBesideTurnpike(grid: Tile[][]) {
  let total = 0;
  let beside = 0;
  grid.forEach((row, y) => row.forEach(({ building }, x) => {
    if (building.population <= 0) return;
    total += building.population;
    const size = DENSE_SIZES[building.type] ?? (building.type === 'mansion' ? 2 : 1);
    for (let ty = y - 1; ty <= y + size; ty++) {
      for (let tx = x - 1; tx <= x + size; tx++) {
        const cornerOnly = (tx < x || tx >= x + size) && (ty < y || ty >= y + size);
        if (!cornerOnly && isTurnpikeTile(grid[ty]?.[tx])) {
          beside += building.population;
          return;
        }
      }
    }
  }));
  return total > 0 ? beside / total : 0;
}

/**
 * Counts turnpike tiles, and how many go somewhere: part of a route serving an airport
 * or marina, or running close to a dense block.
 */
function surveyRoutes(grid: Tile[][]) {
  const hubs: Spot[] = [];
  const dense: (Spot & { crowd: number })[] = [];
  grid.forEach((row, y) => row.forEach(({ building }, x) => {
    if (
      !building.powered || building.abandoned ||
      (building.constructionProgress !== undefined && building.constructionProgress < 100)
    ) return;
    const hubSize = HUB_SIZES[building.type];
    if (hubSize) hubs.push({ x, y, size: hubSize });
    const denseSize = DENSE_SIZES[building.type];
    if (denseSize) dense.push({ x, y, size: denseSize, crowd: building.population + building.jobs });
  }));

  const nearHub = (x: number, y: number) => hubs.some(h => stepsTo(x, y, h) <= TURNPIKE.hubReach);
  const nearCrowd = (x: number, y: number) => {
    let crowd = 0;
    for (const b of dense) if (stepsTo(x, y, b) <= TURNPIKE.denseReach) crowd += b.crowd;
    return crowd >= TURNPIKE.denseCrowd;
  };

  let tiles = 0;
  let routed = 0;
  const seen = new Set<Tile>();
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (!isTurnpikeTile(grid[y][x]) || seen.has(grid[y][x])) continue;
      // Walk the whole connected route from here
      const queue = [[x, y]];
      seen.add(grid[y][x]);
      let serves = false;
      for (let i = 0; i < queue.length; i++) {
        const [cx, cy] = queue[i];
        serves = serves || nearHub(cx, cy);
        for (const [nx, ny] of [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]]) {
          const next = grid[ny]?.[nx];
          if (next && isTurnpikeTile(next) && !seen.has(next)) {
            seen.add(next);
            queue.push([nx, ny]);
          }
        }
      }
      tiles += queue.length;
      // A hub validates a whole long route; a dense block only the tiles beside it
      if (serves && queue.length >= TURNPIKE.minRoute) routed += queue.length;
      else routed += queue.filter(([qx, qy]) => nearCrowd(qx, qy)).length;
    }
  }
  return { tiles, routed };
}

export function getTurnpike(grid: Tile[][], population: number, price = TURNPIKE.defaultRate) {
  const rate = Math.max(TURNPIKE.minRate, Math.min(TURNPIKE.maxRate, price));
  const { tiles, routed } = surveyRoutes(grid);
  const fullTiles = Math.max(TURNPIKE.minFullTiles, Math.ceil(population / TURNPIKE.residentsPerTile));
  const usage = Math.min(1, (routed + (tiles - routed) * TURNPIKE.randomTrafficShare) / fullTiles);
  const drivers = 1 - TURNPIKE.driversLostPerDollar * (rate - TURNPIKE.minRate);

  // How much of the city the turnpike touches, split into useful and random
  const reach = Math.min(1, tiles / fullTiles);
  const useful = tiles > 0 ? reach * (routed / tiles) : 0;
  const random = reach - useful;
  const steep = (rate - TURNPIKE.minRate) / (TURNPIKE.maxRate - TURNPIKE.minRate); // 0 at the lowest price, 1 at the top
  const route = TURNPIKE.routeDemand * (useful - random);
  const noise = tiles > 0 ? Math.min(TURNPIKE.maxNoise, TURNPIKE.noisePerShare * shareBesideTurnpike(grid)) : 0;

  return {
    rate,
    tiles,
    routed,
    fullTiles,
    usage,
    income: Math.round(population * TURNPIKE.perResident * rate * drivers * usage),
    happinessPenalty:
      (rate - TURNPIKE.minRate) * TURNPIKE.unhappinessPerDollar * reach + TURNPIKE.randomUnhappiness * random,
    noise, // transit doesn't make a highway next door any quieter
    commercialDemand: route + TURNPIKE.priceShopGain * steep * reach,
    industrialDemand: route - TURNPIKE.priceIndustryLoss * steep * reach,
  };
}
