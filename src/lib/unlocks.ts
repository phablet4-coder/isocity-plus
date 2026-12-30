import { Tool } from '@/types/game';

// Population a city needs before it can support each build. Anything not listed is open from the start.
export const UNLOCK_POPULATION: Partial<Record<Tool, number>> = {
  rail: 1000,
  rail_station: 1000,
  marina_docks_small: 2000,
  pier_large: 2000,
  subway: 3000,
  subway_station: 3000,
  museum: 3000,
  university: 4000,
  stadium: 8000,
  baseball_stadium: 8000,
  amusement_park: 10000,
  airport: 12000,
  space_program: 25000,
};

/** Free build starts with everything unlocked and money that doesn't run out. */
export const FREE_BUILD_PEAK = 1_000_000;
export const FREE_BUILD_MONEY = 999_999_999;

/** Unlocks are based on the biggest the city has ever been, so they never re-lock. */
export function getLockedPopulation(tool: Tool, peakPopulation: number): number | null {
  const needed = UNLOCK_POPULATION[tool];
  return needed !== undefined && peakPopulation < needed ? needed : null;
}
