// Big projects that outsiders offer to build in the city. Saying yes is easy, getting out is not.
import type { BuildingType, PartyId } from '@/types/game';

export const OFFERS_CONFIG = {
  chancePerMonth: 0.25,
  waitAfterAnswer: 4,      // months before the next offer
  terminationShare: 1.25,  // of the city's best yearly GDP since signing
};

export type OfferCity = { gdp: number; population: number; safety: number; health: number; environment: number };

type Effects = { environment?: number; health?: number; education?: number; safety?: number; happiness?: number };

export type Offer = {
  id: string;
  name: string;
  pitch: string;
  building: BuildingType;   // which building art it uses
  payShare: number;         // share of monthly GDP paid to the city
  minPay: number;
  jobs: number;
  effects: Effects;
  /** Stays for good, even after the contract is cancelled. */
  permanent?: boolean;
  /** Approval lost for as long as it is in town, by who is in office. */
  politics: Record<PartyId, number>;
  requires: string;
  /** The least a city needs to be asked. Falling well short of it later drives the project away. */
  needs: Partial<OfferCity>;
};

export const OFFERS: Offer[] = [
  {
    id: 'nuclear_dump', name: 'Nuclear Waste Dump', building: 'factory_large',
    pitch: 'A federal contractor needs somewhere to bury spent fuel.',
    payShare: 0.3, minPay: 3000, jobs: 60,
    effects: { environment: -25, health: -25 }, permanent: true,
    politics: { conservative: 20, moderate: 28, liberal: 40 },
    requires: 'population 2,000 and GDP $200k',
    needs: { population: 2000, gdp: 200_000 },
  },
  {
    id: 'data_center', name: 'Data Center', building: 'warehouse',
    pitch: 'A tech giant wants to build a server campus, and it is thirsty for power and water.',
    payShare: 0.2, minPay: 2500, jobs: 80,
    effects: { environment: -8, happiness: -3 },
    politics: { conservative: 3, moderate: 10, liberal: 24 },
    requires: 'population 5,000, GDP $750k and safety 40',
    needs: { population: 5000, gdp: 750_000, safety: 40 },
  },
  {
    id: 'chemical_plant', name: 'Chemical Plant', building: 'factory_large',
    pitch: 'A chemical company is looking for cheap land and friendly rules.',
    payShare: 0.15, minPay: 2000, jobs: 250,
    effects: { environment: -15, health: -10 },
    politics: { conservative: 3, moderate: 10, liberal: 20 },
    requires: 'population 3,000 and environment 40',
    needs: { population: 3000, environment: 40 },
  },
  {
    id: 'casino', name: 'Casino Resort', building: 'mall',
    pitch: 'A casino group promises tourists, shows and a cut of the tables.',
    payShare: 0.12, minPay: 2000, jobs: 300,
    effects: { safety: -15 },
    politics: { conservative: 16, moderate: 6, liberal: 4 },
    requires: 'population 10,000 and safety 45',
    needs: { population: 10_000, safety: 45 },
  },
  {
    id: 'spaceport', name: 'Space Port', building: 'space_program',
    pitch: 'A launch company wants a pad, and will fund science in your schools.',
    payShare: 0.1, minPay: 3000, jobs: 200,
    effects: { environment: -10, education: 25 },
    politics: { conservative: 4, moderate: 5, liberal: 8 },
    requires: 'population 20,000, GDP $3M and safety 50',
    needs: { population: 20_000, gdp: 3_000_000, safety: 50 },
  },
  {
    id: 'prison', name: 'Regional Prison', building: 'police_station',
    pitch: 'The state needs a new prison and pays per bed.',
    payShare: 0.08, minPay: 1500, jobs: 150,
    effects: { safety: -8, happiness: -5 },
    politics: { conservative: 3, moderate: 6, liberal: 12 },
    requires: 'population 3,000 and safety 30',
    needs: { population: 3000, safety: 30 },
  },
  {
    id: 'research_campus', name: 'Research Campus', building: 'university',
    pitch: 'A university wants a second campus in a safe, healthy city.',
    payShare: 0.05, minPay: 1000, jobs: 200,
    effects: { education: 20 },
    politics: { conservative: 3, moderate: 0, liberal: 0 },
    requires: 'population 15,000, safety 55 and health 40',
    needs: { population: 15_000, safety: 55, health: 40 },
  },
  {
    id: 'research_hospital', name: 'Research Hospital', building: 'hospital',
    pitch: 'A medical school is looking for a home for its teaching hospital.',
    payShare: 0.03, minPay: 500, jobs: 180,
    effects: { health: 25 },
    politics: { conservative: 0, moderate: 0, liberal: 0 },
    requires: 'population 8,000, health 50, safety 40 and environment 40',
    needs: { population: 8000, health: 50, safety: 40, environment: 40 },
  },
];

export const getOffer = (id?: string) => OFFERS.find(o => o.id === id);

export const isEligible = (offer: Offer, city: OfferCity) =>
  (Object.keys(offer.needs) as (keyof OfferCity)[]).every(key => city[key] >= offer.needs[key]!);

export type Contract = { id: string; pay: number; x: number; y: number; peakGdp?: number; strikes?: number };

export type Contracts = {
  active: Contract[];
  pending?: string;       // offer waiting for an answer
  wait: number;           // months until the next offer
  banned?: number;        // elections before anyone will make an offer again, after one walked out
  contaminated?: boolean; // left behind by a waste dump, for good
};

export const NO_CONTRACTS: Contracts = { active: [], wait: 0 };

export const getOfferPay = (offer: Offer, gdp: number) => Math.max(offer.minPay, Math.round((gdp / 12) * offer.payShare));

/** Charged on the best GDP since signing, so shrinking the city first doesn't make leaving cheaper. */
export const getTerminationFee = (gdp: number, contract?: Contract) =>
  Math.round(Math.max(gdp, contract?.peakGdp ?? 0) * OFFERS_CONFIG.terminationShare);

/** Remember how rich the city has been while each contract was running. */
export function trackPeakGdp(contracts: Contracts | undefined, gdp: number): Contracts | undefined {
  if (!contracts?.active.some(c => gdp > (c.peakGdp ?? 0))) return contracts;
  return { ...contracts, active: contracts.active.map(c => ({ ...c, peakGdp: Math.max(gdp, c.peakGdp ?? 0) })) };
}

export const getContractIncome = (contracts?: Contracts) =>
  (contracts?.active ?? []).reduce((sum, c) => sum + c.pay, 0);

/** What the projects in town do to the city's ratings. */
export function getContractEffects(contracts?: Contracts): Required<Effects> {
  const total = { environment: 0, health: 0, education: 0, safety: 0, happiness: 0 };
  const add = (effects: Effects) => {
    for (const key of Object.keys(effects) as (keyof Effects)[]) total[key] += effects[key] ?? 0;
  };
  for (const contract of contracts?.active ?? []) {
    const offer = getOffer(contract.id);
    if (offer && !offer.permanent) add(offer.effects);
  }
  if (contracts?.contaminated) add(getOffer('nuclear_dump')!.effects);
  return total;
}

export function getContractPolitics(contracts?: Contracts): Record<PartyId, number> {
  const total = { conservative: 0, moderate: 0, liberal: 0 };
  for (const contract of contracts?.active ?? []) {
    const offer = getOffer(contract.id);
    if (!offer) continue;
    for (const party of Object.keys(total) as PartyId[]) total[party] += offer.politics[party];
  }
  return total;
}

/** Run once a month: maybe put a new offer on the table. */
export function advanceOffers(contracts: Contracts | undefined, city: OfferCity): Contracts {
  const current = contracts ?? NO_CONTRACTS;
  if (current.banned) return current.pending ? { ...current, pending: undefined } : current;
  if (current.pending) return current;
  if (current.wait > 0) return { ...current, wait: current.wait - 1 };
  if (Math.random() >= OFFERS_CONFIG.chancePerMonth) return current;
  const choices = OFFERS.filter(o => !current.active.some(c => c.id === o.id) && isEligible(o, city));
  if (choices.length === 0) return current;
  return { ...current, pending: choices[Math.floor(Math.random() * choices.length)].id };
}
