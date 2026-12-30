// Checks on data that comes from outside this browser: imported or shared cities.
import { BUILDING_STATS } from '@/games/isocity/types/buildings';

const MAX_GRID = 500;
const ZONES = new Set(['none', 'residential', 'commercial', 'industrial']);

type Data = Record<string, unknown>;
const isObject = (v: unknown): v is Data => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const within = (v: unknown, min: number, max: number) => isNumber(v) && v >= min && v <= max;
const owns = (object: object, key: unknown) => typeof key === 'string' && Object.prototype.hasOwnProperty.call(object, key);

/** Whether a parsed city is safe to hand to the game. */
export function isValidSave(save: unknown): boolean {
  if (!isObject(save) || !isObject(save.stats) || !Array.isArray(save.grid)) return false;
  const size = save.gridSize;
  if (!Number.isInteger(size) || !within(size, 10, MAX_GRID) || save.grid.length !== size) return false;
  if (!isNumber(save.stats.money) || !isNumber(save.stats.population)) return false;
  if (save.cityName !== undefined && (typeof save.cityName !== 'string' || save.cityName.length > 100)) return false;
  const contracts = save.contracts;
  if (contracts !== undefined && !(isObject(contracts) && isNumber(contracts.wait) && Array.isArray(contracts.active) &&
    contracts.active.every(c => isObject(c) && typeof c.id === 'string' && isNumber(c.pay)))) return false;
  return save.grid.every(row =>
    Array.isArray(row) && row.length === size && row.every(tile =>
      isObject(tile) && isObject(tile.building) && owns(BUILDING_STATS, tile.building.type) &&
      typeof tile.zone === 'string' && ZONES.has(tile.zone)));
}
