import { Government, PartyId, Stats } from '@/types/game';

export const POLITICS = {
  termMonths: 4,          // about 30 minutes at normal speed, 12 at the fastest
  maxLoadCost: 40,        // approval lost when debt is at the borrowing limit
  maxTimeCost: 25,        // approval lost for carrying debt a long time
  timeCostPerMonth: 3,    // reaches the maximum after about two terms
  fullTimeCostLoad: 0.25, // smaller debts age more gently than this share of the limit
  debtFreeRecovery: 3,    // months of "debt memory" forgiven per debt-free month
  promiseKept: 8,
  promiseBroken: 8,
};

type City = {
  stats: Pick<Stats, 'happiness' | 'health' | 'education' | 'safety' | 'environment' | 'income' | 'expenses'>;
  taxRate: number;
  debtLoad: number; // debt as a share of the borrowing limit, 0-1
  controversy?: Record<PartyId, number>; // approval lost to contracted projects
};

type Promise_ = { label: string; kept: (city: City) => boolean };

export const PARTIES: Record<PartyId, { name: string; debtWeight: number; promises: Promise_[] }> = {
  conservative: {
    name: 'Conservative',
    debtWeight: 1.5,
    promises: [
      { label: 'Tax at 9% or lower', kept: c => c.taxRate <= 9 },
      { label: 'Debt under 25% of the limit', kept: c => c.debtLoad < 0.25 },
    ],
  },
  liberal: {
    name: 'Liberal',
    debtWeight: 0.7,
    promises: [
      { label: 'Health, education and safety average 50% or more', kept: c => (c.stats.health + c.stats.education + c.stats.safety) / 3 >= 50 },
      { label: 'Environment at 50% or more', kept: c => c.stats.environment >= 50 },
    ],
  },
  moderate: {
    name: 'Moderate',
    debtWeight: 1,
    promises: [
      { label: 'Budget balanced', kept: c => c.stats.income >= c.stats.expenses },
      { label: 'Happiness at 50% or more', kept: c => c.stats.happiness >= 50 },
    ],
  },
};

export function createGovernment(): Government {
  return { party: 'moderate', monthsInOffice: 0, debtMonths: 0, approval: 50 };
}

/** Approval lost to debt: more for a heavier load, and more the longer it is carried. */
export function getDebtPoliticalCost(party: PartyId, debtLoad: number, debtMonths: number): number {
  const load = Math.min(1, Math.max(0, debtLoad));
  const loadCost = load * POLITICS.maxLoadCost;
  const timeCost = Math.min(POLITICS.maxTimeCost, debtMonths * POLITICS.timeCostPerMonth)
    * Math.min(1, load / POLITICS.fullTimeCostLoad);
  return Math.round((loadCost + timeCost) * PARTIES[party].debtWeight);
}

export function getApproval(government: Government, city: City): number {
  const promises = PARTIES[government.party].promises.reduce(
    (sum, p) => sum + (p.kept(city) ? POLITICS.promiseKept : -POLITICS.promiseBroken), 0);
  const mood = (city.stats.happiness - 50) * 0.5;
  const cost = getDebtPoliticalCost(government.party, city.debtLoad, government.debtMonths);
  const projects = city.controversy?.[government.party] ?? 0;
  return Math.round(Math.min(100, Math.max(0, 50 + mood + promises - cost - projects)));
}

/** Voters who throw a party out pick the answer to whatever is bothering them most. */
function pickChallenger(incumbent: PartyId, city: City): PartyId {
  const services = (city.stats.health + city.stats.education + city.stats.safety) / 3;
  const wanted: PartyId = city.debtLoad >= 0.25 || city.taxRate > 9 ? 'conservative'
    : services < 50 ? 'liberal'
    : 'moderate';
  if (wanted !== incumbent) return wanted;
  return incumbent === 'moderate' ? 'liberal' : 'moderate';
}

/** Call once per game month. Returns the updated government and, on election day, the result. */
export function advanceMonth(government: Government, city: City): { government: Government; result?: string } {
  const debtMonths = city.debtLoad > 0
    ? government.debtMonths + 1
    : Math.max(0, government.debtMonths - POLITICS.debtFreeRecovery);
  const current = { ...government, debtMonths, monthsInOffice: government.monthsInOffice + 1 };
  current.approval = getApproval(current, city);

  if (current.monthsInOffice < POLITICS.termMonths) return { government: current };

  const won = current.approval >= 50;
  const party = won ? current.party : pickChallenger(current.party, city);
  const next = { ...current, party, monthsInOffice: 0 };
  next.approval = getApproval(next, city);
  return {
    government: next,
    result: won
      ? `The ${PARTIES[party].name} government was re-elected with ${current.approval}% approval.`
      : `Voters replaced the ${PARTIES[current.party].name} government (${current.approval}% approval). The ${PARTIES[party].name} party now runs the city.`,
  };
}
