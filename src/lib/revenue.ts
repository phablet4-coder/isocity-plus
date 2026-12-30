import { BuildingType, Tile } from '@/types/game';
import { portEarnings, portUpkeep } from './ports';
import { HUB } from './hub';

// Monthly dollars. Venues and ports earn their full amount once the city is big enough to fill them.
export const REVENUE = {
  fullDemandPopulation: 5000,
  airport: { each: 4000, max: 2 },
  seaport: { each: 1500, max: 3 },
  stadium: { each: 700, max: 2 },
  museum: { each: 400, max: 3 },
  amusementPark: { each: 900, max: 1 },
  spaceport: { each: 1200, max: 1 },
  farePerStation: 600,
  farePerResident: 0.08,   // cap on total fares: stations can't sell more rides than there are people
  busMinPopulation: 600,   // matches BUS_MIN_POPULATION, when buses appear on the map
  busLossPerResident: 0.04,
  tollPerResident: 0.12,
  tollTrafficLoss: 0.5,    // share of toll income lost once drivers are fully fed up
  tollRidershipBoost: 0.3, // more people ride transit when roads cost money
  tollHappinessPenalty: 12,
  tollDemandPenalty: 15,
  tollFatigueRate: 0.0008, // per tick: about half way after one game month
};

type Venue = 'airport' | 'seaport' | 'stadium' | 'museum' | 'amusementPark' | 'spaceport';

const VENUE_TYPES: Partial<Record<BuildingType, Venue>> = {
  airport: 'airport',
  marina_docks_small: 'seaport',
  pier_large: 'seaport',
  stadium: 'stadium',
  baseball_stadium: 'stadium',
  museum: 'museum',
  amusement_park: 'amusementPark',
  space_program: 'spaceport',
};

export type Revenue = {
  airports: number;
  seaports: number;
  attractions: number;
  fares: number;
  tolls: number;
  busLoss: number;
  portUpkeep: number;
};

export function getRevenue(grid: Tile[][], population: number, tollRoads = false, tollFatigue = 0, hub = false): Revenue {
  // Each working venue's size: 1, or more for an upgraded airport or marina
  const sizes: Record<Venue, number[]> = { airport: [], seaport: [], stadium: [], museum: [], amusementPark: [], spaceport: [] };
  let stations = 0;
  let upkeep = 0;
  let roads = 0;
  let turnpikes = 0;

  for (const row of grid) {
    for (const { building, isTurnpike, facility } of row) {
      if (building.type === 'road' || building.type === 'bridge') {
        roads++;
        if (isTurnpike) turnpikes++;
      }
      upkeep += portUpkeep(building.type, building.level);
      if (building.abandoned || !building.powered || facility) continue;
      if (building.constructionProgress !== undefined && building.constructionProgress < 100) continue;
      if (building.type === 'rail_station' || building.type === 'subway_station') stations++;
      const venue = VENUE_TYPES[building.type];
      if (venue) sizes[venue].push(portEarnings(building.type, building.level));
    }
  }

  const demand = Math.min(1, population / REVENUE.fullDemandPopulation);
  // Only the biggest few of each kind earn
  const earn = (v: Venue) => Math.round(
    sizes[v].sort((a, b) => b - a).slice(0, REVENUE[v].max).reduce((sum, s) => sum + s, 0) * REVENUE[v].each * demand);
  // Turnpike drivers already pay, so city tolls only cover the other roads
  const otherRoads = roads > 0 ? 1 - turnpikes / roads : 1;
  const rides = Math.min(stations * REVENUE.farePerStation, population * REVENUE.farePerResident);

  // The hub carrier uses the biggest airport
  if (hub && sizes.airport.length > 0) {
    sizes.airport.sort((a, b) => b - a);
    sizes.airport[0] *= HUB.airportIncome;
  }

  return {
    airports: earn('airport'),
    seaports: earn('seaport'),
    attractions: earn('stadium') + earn('museum') + earn('amusementPark') + earn('spaceport'),
    fares: Math.round(rides * (tollRoads ? 1 + REVENUE.tollRidershipBoost : 1)),
    tolls: tollRoads
      ? Math.round(population * REVENUE.tollPerResident * otherRoads * (1 - REVENUE.tollTrafficLoss * tollFatigue))
      : 0,
    portUpkeep: upkeep,
    busLoss: population >= REVENUE.busMinPopulation
      ? Math.round(population * REVENUE.busLossPerResident)
      : 0,
  };
}
