import type { Tile } from '@/types/game';

export const BRIDGE_TOLLS = {
  perResident: 0.1,   // monthly income per resident if every driver had to pay
  freeShare: 0.6,     // share still paying when there is a free way across somewhere
  unhappiness: 3,     // per tolled bridge, doubled when there is no free way across
  maxUnhappiness: 12,
};

/** Counts road bridges once each, by their first tile. Turnpike bridges are neither free nor tolled here. */
export function getBridgeTolls(grid: Tile[][], population: number) {
  let tolled = 0;
  let free = 0;
  for (const row of grid) {
    for (const { building, isTollBridge, isTurnpike } of row) {
      if (building.type !== 'bridge' || building.bridgePosition !== 'start') continue;
      if (building.bridgeTrackType === 'rail' || isTurnpike) continue;
      if (isTollBridge) tolled++;
      else free++;
    }
  }
  // Each extra toll bridge mostly splits the same drivers
  const paying = (1 - 0.5 ** tolled) * (free > 0 ? BRIDGE_TOLLS.freeShare : 1);
  return {
    tolled,
    free,
    income: Math.round(population * BRIDGE_TOLLS.perResident * paying),
    happinessPenalty: Math.min(BRIDGE_TOLLS.maxUnhappiness, tolled * BRIDGE_TOLLS.unhappiness * (free > 0 ? 1 : 2)),
  };
}
