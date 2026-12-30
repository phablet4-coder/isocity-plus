import { GameState, Government, Stats, Tile, AdjacentCity } from '@/types/game';

export const LOANS = {
  maxDebtToGdp: 1.5,
  baseRate: 8,      // annual %, before the city's economy and connections
  minRate: 3,
  maxRate: 18,
  gdpPerConnectionType: 0.05, // land, sea and air links each grow GDP by 5%
};

export type CreditTerms = {
  gdp: number;       // annual
  limit: number;
  available: number;
  rate: number;      // annual %
  monthlyInterest: number;
  factors: { label: string; change: number }[];
};

type CityInput = {
  grid: Tile[][];
  adjacentCities: AdjacentCity[];
  stats: Pick<Stats, 'population' | 'jobs' | 'happiness' | 'money'>;
  debt?: number;
  government?: Government;
};

export function getCreditTerms({ grid, adjacentCities, stats, debt = 0, government }: CityInput): CreditTerms {
  let rail = false, sea = false, air = false;
  for (const row of grid) {
    for (const tile of row) {
      const b = tile.building;
      if (b.constructionProgress !== undefined && b.constructionProgress < 100) continue;
      if (b.type === 'rail_station') rail = true;
      else if (b.type === 'marina_docks_small' || b.type === 'pier_large') sea = true;
      else if (b.type === 'airport') air = true;
    }
  }
  const neighbors = adjacentCities.filter(c => c.connected).length;

  const linkTypes = Number(neighbors > 0 || rail) + Number(sea) + Number(air);
  // Same tax base the income formula uses: $10 per resident and $5 per job each month
  const gdp = Math.round(
    (stats.population * 10 + stats.jobs * 5) * 12 * (1 + linkTypes * LOANS.gdpPerConnectionType)
  );
  const limit = Math.round(gdp * LOANS.maxDebtToGdp);

  const factors: CreditTerms['factors'] = [];
  const add = (label: string, change: number) => {
    if (change !== 0) factors.push({ label, change });
  };
  add('Roads to neighbor cities', -0.5 * Math.min(3, neighbors));
  add('Rail station', rail ? -0.5 : 0);
  add('Sea port (marina or pier)', sea ? -1 : 0);
  add('Airport', air ? -1 : 0);
  const jobRatio = stats.population > 0 ? stats.jobs / stats.population : 0;
  add('Employment', jobRatio >= 0.9 ? -0.5 : jobRatio < 0.6 ? 2 : 0);
  add('Happiness', stats.happiness >= 60 ? -0.5 : stats.happiness < 40 ? 2 : 0);
  const used = limit > 0 ? Math.min(1, debt / limit) : debt > 0 ? 1 : 0;
  add('Existing debt', Math.round(used * 6 * 10) / 10);
  add('Out of cash', stats.money < 0 ? 2 : 0);
  // Lenders charge more when the government looks likely to fall
  const approval = government?.approval ?? 50;
  add('Political risk', approval < 40 ? 2 : approval >= 60 ? -0.5 : 0);

  const raw = factors.reduce((sum, f) => sum + f.change, LOANS.baseRate);
  const rate = Math.round(Math.min(LOANS.maxRate, Math.max(LOANS.minRate, raw)) * 10) / 10;

  return {
    gdp,
    limit,
    available: Math.max(0, limit - debt),
    rate,
    monthlyInterest: Math.round(debt * rate / 100 / 12),
    factors,
  };
}

export function takeLoan(state: GameState, amount: number): GameState {
  const borrowed = Math.floor(Math.min(amount, getCreditTerms(state).available));
  if (borrowed <= 0) return state;
  return {
    ...state,
    debt: (state.debt ?? 0) + borrowed,
    stats: { ...state.stats, money: state.stats.money + borrowed },
  };
}

export function repayLoan(state: GameState, amount: number): GameState {
  const paid = Math.floor(Math.min(amount, state.debt ?? 0, state.stats.money));
  if (paid <= 0) return state;
  return {
    ...state,
    debt: (state.debt ?? 0) - paid,
    stats: { ...state.stats, money: state.stats.money - paid },
  };
}
