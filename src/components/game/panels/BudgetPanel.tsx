'use client';

import React from 'react';
import { msg, useMessages } from 'gt-next';
import { useGame } from '@/context/GameContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { getCreditTerms, LOANS } from '@/lib/loans';
import { getRevenue } from '@/lib/revenue';
import { getTurnpike, TURNPIKE } from '@/lib/turnpike';
import { getLoanWarnings } from '@/lib/loanWarnings';
import { getBridgeTolls } from '@/lib/bridgeTolls';
import { getShortfalls } from '@/lib/decline';
import { getContractIncome, getOffer, getTerminationFee } from '@/lib/offers';
import { createGovernment, getDebtPoliticalCost, PARTIES, POLITICS } from '@/lib/politics';
import { Switch } from '@/components/ui/switch';

// Translatable UI labels
const UI_LABELS = {
  budget: msg('Budget'),
  income: msg('Income'),
  expenses: msg('Expenses'),
  net: msg('Net'),
};

export function BudgetPanel() {
  const { state, setActivePanel, setBudgetFunding, borrow, repay, setTollRoads, setTurnpikeRate, endContract } = useGame();
  const { budget, stats } = state;
  const m = useMessages();
  const credit = getCreditTerms(state);
  const government = state.government ?? createGovernment();
  const party = PARTIES[government.party];
  const debtLoad = credit.limit > 0 ? (state.debt ?? 0) / credit.limit : (state.debt ?? 0) > 0 ? 1 : 0;
  const monthsLeft = POLITICS.termMonths - government.monthsInOffice;
  const city = { stats, taxRate: state.taxRate, debtLoad };
  const contracts = state.contracts?.active ?? [];
  const contaminated = !!state.contracts?.contaminated;
  const turnpike = getTurnpike(state.grid, stats.population, state.turnpikeRate);
  const revenue = getRevenue(state.grid, stats.population, state.tollRoads, state.tollFatigue, state.airlineHub?.status === 'active');
  const revenueRows = [
    [state.airlineHub?.status === 'active' ? `Airports (${state.airlineHub.airline} hub)` : 'Airports', revenue.airports],
    ['Seaports', revenue.seaports],
    ['Attractions', revenue.attractions],
    ['Rail and subway fares', revenue.fares],
    ['Road tolls', revenue.tolls],
    ['Turnpike', turnpike.income],
    ['Toll bridges', getBridgeTolls(state.grid, stats.population).income],
    ['Contracts', getContractIncome(state.contracts)],
    ['Airport and marina upkeep', -revenue.portUpkeep],
    ['Bus losses', -revenue.busLoss],
  ] as const;
  const debt = state.debt ?? 0;
  const [ending, setEnding] = React.useState('');
  const [loanAmount, setLoanAmount] = React.useState(0);
  const [repayAmount, setRepayAmount] = React.useState(0);
  const nextLoan = Math.min(loanAmount, credit.available);
  const maxRepay = Math.floor(Math.max(0, Math.min(debt, state.stats.money)));
  const nextRepay = Math.min(repayAmount, maxRepay);
  // About 100 stops along each slider, in round thousands; the far end is always the exact maximum
  const stepFor = (max: number) => Math.max(1, Math.min(max, Math.round(max / 100000) * 1000 || 1000));
  const snap = (value: number, max: number) => (value + stepFor(max) > max ? max : value);
  const warnings = getLoanWarnings(state, nextLoan);
  const money = (n: number) => `$${Math.round(n).toLocaleString()}`;
  // Interest after the next loan, including the higher rate the extra debt brings
  const interestAfter = getCreditTerms({ ...state, debt: debt + nextLoan }).monthlyInterest;

  const categories = [
    { key: 'police', ...budget.police },
    { key: 'fire', ...budget.fire },
    { key: 'health', ...budget.health },
    { key: 'education', ...budget.education },
    { key: 'transportation', ...budget.transportation },
    { key: 'parks', ...budget.parks },
    { key: 'power', ...budget.power },
    { key: 'water', ...budget.water },
  ];

  return (
    <Dialog open={true} onOpenChange={() => setActivePanel('none')}>
      <DialogContent className="max-w-[500px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{m(UI_LABELS.budget)}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4 pb-4 border-b border-border">
            <div>
              <div className="text-muted-foreground text-xs mb-1">{m(UI_LABELS.income)}</div>
              <div className="text-green-400 font-mono">${stats.income.toLocaleString()}/mo</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">{m(UI_LABELS.expenses)}</div>
              <div className="text-red-400 font-mono">${stats.expenses.toLocaleString()}/mo</div>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">{m(UI_LABELS.net)}</div>
              <div className={`font-mono ${stats.income - stats.expenses >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${(stats.income - stats.expenses).toLocaleString()}/mo
              </div>
            </div>
          </div>

          <div className="space-y-2 pb-4 border-b border-border text-sm">
            <div className="font-medium">Revenue and transit (per month)</div>
            {revenueRows.map(([label, value]) => (
              <div key={label} className="flex justify-between">
                <span className="text-muted-foreground">{label}</span>
                <span className={`font-mono ${value < 0 ? 'text-red-400' : ''}`}>
                  {value < 0 ? '-' : ''}{money(Math.abs(value))}
                </span>
              </div>
            ))}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Residents near a station</span>
              <span className="font-mono">{Math.round((stats.transitCoverage ?? 0) * 100)}%</span>
            </div>
            {turnpike.tiles > 0 && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between">
                  <Label>Turnpike price ({turnpike.tiles} tiles)</Label>
                  <span className="font-mono">${turnpike.rate}</span>
                </div>
                <Slider
                  value={[turnpike.rate]}
                  onValueChange={([v]) => setTurnpikeRate(v)}
                  min={TURNPIKE.minRate}
                  max={TURNPIKE.maxRate}
                  step={1}
                />
                <p className="text-xs text-muted-foreground">
                  Always on. A higher price draws shops but drives industry away, and annoys drivers.
                  Tiles by towers, offices or malls, or on {TURNPIKE.minRoute}+ tile routes to an airport or marina,
                  help business. Others hurt. Homes right beside it get noisy.
                  {turnpike.usage < 1 && ` Your city could fill ${turnpike.fullTiles} tiles.`}
                </p>
                <p className="text-xs">
                  Going somewhere: {turnpike.routed} of {turnpike.tiles} tiles
                  {turnpike.noise >= 0.5 && ` · Noise: -${Math.round(turnpike.noise)} happiness`}
                </p>
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <Label htmlFor="toll-roads">Toll roads</Label>
              <Switch id="toll-roads" checked={!!state.tollRoads} onCheckedChange={setTollRoads} />
            </div>
            <div className="text-xs text-muted-foreground">
              Quick money and more transit riders, but drivers get unhappier the longer tolls stay.
              {(state.tollFatigue ?? 0) > 0.01 && ` Driver frustration: ${Math.round((state.tollFatigue ?? 0) * 100)}%.`}
            </div>
          </div>

          {(contracts.length > 0 || contaminated) && (
            <div className="space-y-2 pb-4 border-b border-border text-sm">
              <div className="font-medium">Contracts</div>
              {contracts.map(c => {
                const offer = getOffer(c.id);
                if (!offer) return null;
                const fee = getTerminationFee(credit.gdp, c);
                const short = stats.money < fee;
                return (
                  <div key={c.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span>{offer.name} · {money(c.pay)}/mo · approval -{offer.politics[government.party]}</span>
                      <Button
                        size="sm"
                        variant={ending === c.id ? 'destructive' : 'outline'}
                        disabled={short}
                        onClick={() => {
                          if (ending !== c.id) return setEnding(c.id);
                          endContract(c.id);
                          setEnding('');
                        }}
                      >
                        {ending === c.id ? `Pay ${money(fee)}` : 'Cancel'}
                      </Button>
                    </div>
                    {!!c.strikes && (
                      <div className="text-xs text-amber-400">
                        On notice: it walks at the next election unless you fix {getShortfalls(c, { ...stats, gdp: credit.gdp }).join(' and ') || 'nothing, you are back in range'}.
                      </div>
                    )}
                    {short && (
                      <div className="text-xs text-muted-foreground">
                        Cancelling costs {money(fee)} (125% of your best GDP since signing). You&apos;re {money(fee - stats.money)} short, so borrow or save up.
                      </div>
                    )}
                  </div>
                );
              })}
              {contaminated && (
                <div className="text-xs text-red-400">Nuclear contamination: environment -25 and health -25, for good.</div>
              )}
            </div>
          )}

          {state.freeBuild ? (
            <div className="pb-4 border-b border-border text-sm text-muted-foreground">
              Free build: endless money, no elections, loans or offers.
            </div>
          ) : (<>
          <div className="space-y-2 pb-4 border-b border-border text-sm">
            <div className="font-medium">{party.name} government</div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Approval (50% wins)</span>
              <span className={`font-mono ${government.approval < 50 ? 'text-red-400' : 'text-green-400'}`}>{government.approval}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Next election</span>
              <span className="font-mono">{monthsLeft} {monthsLeft === 1 ? 'month' : 'months'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Political cost of debt ({government.debtMonths} months held)</span>
              <span className="font-mono">-{getDebtPoliticalCost(government.party, debtLoad, government.debtMonths)}</span>
            </div>
            {party.promises.map(p => (
              <div key={p.label} className="text-xs text-muted-foreground">
                {p.kept(city) ? '✓' : '✗'} {p.label}
              </div>
            ))}
          </div>

          <div className="space-y-2 pb-4 border-b border-border text-sm">
            <div className="font-medium">Loans</div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">City GDP (per year)</span>
              <span className="font-mono">{money(credit.gdp)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Debt / limit ({LOANS.maxDebtToGdp * 100}% of GDP)</span>
              <span className="font-mono">{money(debt)} / {money(credit.limit)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Interest rate</span>
              <span className="font-mono">{credit.rate}% ({money(credit.monthlyInterest)}/mo)</span>
            </div>
            <div className="text-xs text-muted-foreground">
              Base {LOANS.baseRate}%
              {credit.factors.map(f => ` · ${f.label} ${f.change > 0 ? '+' : ''}${f.change}`)}
            </div>
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-3">
                <Slider
                  aria-label="Amount to borrow"
                  value={[nextLoan]}
                  onValueChange={([value]) => setLoanAmount(snap(value, credit.available))}
                  min={0}
                  max={credit.available}
                  step={stepFor(credit.available)}
                  disabled={credit.available <= 0}
                  className="flex-1"
                />
                <Button
                  size="sm"
                  className="w-44"
                  variant={warnings.length ? 'destructive' : 'default'}
                  disabled={nextLoan <= 0}
                  onClick={() => { borrow(nextLoan); setLoanAmount(0); }}
                >
                  Borrow {money(nextLoan)}
                </Button>
              </div>
              {debt > 0 && (
                <div className="flex items-center gap-3">
                  <Slider
                    aria-label="Amount to repay"
                    value={[nextRepay]}
                    onValueChange={([value]) => setRepayAmount(snap(value, maxRepay))}
                    min={0}
                    max={maxRepay}
                    step={stepFor(maxRepay)}
                    disabled={maxRepay <= 0}
                    className="flex-1"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-44"
                    disabled={nextRepay <= 0}
                    onClick={() => { repay(nextRepay); setRepayAmount(0); }}
                  >
                    Repay {money(nextRepay)}
                  </Button>
                </div>
              )}
            </div>
            {warnings.map(warning => (
              <div key={warning} role="alert" className="text-xs text-red-400">
                ⚠ {warning}
              </div>
            ))}
            {nextLoan > 0 && (
              <div className="text-xs text-muted-foreground">
                After borrowing, interest would be {money(interestAfter)}/mo.
              </div>
            )}
          </div>

          </>)}

          <div className="space-y-4">
            {categories.map(cat => (
              <div key={cat.key} className="flex items-center gap-4">
                <Label className="w-28 text-sm">{cat.name}</Label>
                <Slider
                  value={[cat.funding]}
                  onValueChange={(value) => setBudgetFunding(cat.key as keyof typeof budget, value[0])}
                  min={0}
                  max={100}
                  step={5}
                  className="flex-1"
                />
                <span className="w-12 text-right font-mono text-sm">{cat.funding}%</span>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
