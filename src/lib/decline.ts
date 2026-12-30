// What happens to a city that grows and then stops looking after itself. Checked on election day.
import type { Contract, Contracts, OfferCity } from './offers';
import { getOffer } from './offers';

export const DECLINE = {
  floor: 30,              // a rating under this counts against you
  recover: 35,            // and this is what it takes to stop an exodus
  minPopulation: 2000,    // small towns haven't had a chance to build services yet
  maxSeverity: 3,
  fleePerTick: 0.00008,   // chance each tick an occupied building empties, per severity (about 25% a term)
  demandPenalty: 25,      // per severity
  offerLeavesBelow: 0.8,  // share of an offer's entry requirement
  offerStrikes: 2,        // elections in a row
  offerFine: 1.5,         // times the best GDP since signing
  offerBanElections: 3,
};

export const METRICS = ['safety', 'health', 'education', 'environment'] as const;
export type Metric = (typeof METRICS)[number];

/** Elections in a row each rating has been under the floor. */
export type Decline = Partial<Record<Metric, number>>;

export type Ratings = Record<Metric, number> & { population: number };

/** 0 while things are fine, rising each election a rating is left to rot. */
export const getSeverity = (decline: Decline = {}) =>
  Math.min(DECLINE.maxSeverity, METRICS.reduce((sum, m) => sum + Math.max(0, (decline[m] ?? 0) - 1), 0));

/** Between elections: fixing a rating stops its exodus straight away. */
export function easeDecline(decline: Decline = {}, city: Ratings): Decline {
  if (!METRICS.some(m => decline[m] && (city[m] >= DECLINE.recover || city.population < DECLINE.minPopulation))) return decline;
  const next = { ...decline };
  for (const m of METRICS) {
    if (city[m] >= DECLINE.recover || city.population < DECLINE.minPopulation) delete next[m];
  }
  return next;
}

/** Which of an offer's requirements the city no longer meets, not counting the harm the offer itself does. */
export function getShortfalls(contract: Contract, city: OfferCity): string[] {
  const offer = getOffer(contract.id);
  if (!offer) return [];
  return (Object.keys(offer.needs) as (keyof OfferCity)[]).filter(key => {
    const ownHarm = key in offer.effects ? Math.min(0, offer.effects[key as Metric] ?? 0) : 0;
    return city[key] - ownHarm < offer.needs[key]! * DECLINE.offerLeavesBelow;
  });
}

/** Election day: count strikes against the city, and see who has had enough. */
export function judgeElection(decline: Decline = {}, contracts: Contracts | undefined, city: Ratings & OfferCity) {
  const notes: string[] = [];
  const next: Decline = {};
  if (city.population >= DECLINE.minPopulation) {
    for (const m of METRICS) {
      const before = decline[m] ?? 0;
      if (city[m] >= DECLINE.floor && !(before >= 2 && city[m] < DECLINE.recover)) continue;
      next[m] = before + 1;
      notes.push(next[m] === 1
        ? `Warning: ${m} is under ${DECLINE.floor}. People will start leaving if it still is next election.`
        : `People and businesses are leaving over poor ${m}. Get it to ${DECLINE.recover} to stop them.`);
    }
  }

  if (!contracts) return { decline: next, contracts, leaving: [] as Contract[], notes };

  const leaving: Contract[] = [];
  const active: Contract[] = [];
  for (const contract of contracts.active) {
    const short = getShortfalls(contract, city);
    const strikes = short.length ? (contract.strikes ?? 0) + 1 : 0;
    const name = getOffer(contract.id)?.name ?? contract.id;
    if (strikes >= DECLINE.offerStrikes) {
      leaving.push(contract);
      notes.push(`The ${name} has walked out. You're fined and its land is ruined.`);
    } else {
      active.push({ ...contract, strikes });
      if (strikes) notes.push(`The ${name} is unhappy about ${short.join(' and ')}. It leaves if that isn't fixed by next election.`);
    }
  }
  const banned = leaving.length ? DECLINE.offerBanElections : Math.max(0, (contracts.banned ?? 0) - 1);
  return { decline: next, contracts: { ...contracts, active, banned }, leaving, notes };
}
