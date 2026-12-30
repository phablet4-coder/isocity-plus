import { GameState } from '@/types/game';
import { getCreditTerms, takeLoan } from './loans';
import { createGovernment, getApproval, POLITICS } from './politics';

const money = (n: number) => `$${Math.round(n).toLocaleString()}`;

/** What the city looks like on election day if it borrows `amount` now and never repays. */
function forecast(state: GameState, amount: number) {
  const after = amount > 0 ? takeLoan(state, amount) : state;
  const terms = getCreditTerms(after);
  const extraInterest = terms.monthlyInterest - getCreditTerms(state).monthlyInterest;
  const expenses = state.stats.expenses + extraInterest;
  const debt = after.debt ?? 0;
  const government = state.government ?? createGovernment();
  const monthsLeft = POLITICS.termMonths - government.monthsInOffice;

  const approval = getApproval(
    { ...government, debtMonths: debt > 0 ? government.debtMonths + monthsLeft : government.debtMonths },
    {
      stats: { ...after.stats, expenses },
      taxRate: after.taxRate,
      debtLoad: debt <= 0 ? 0 : terms.limit > 0 ? Math.min(1, debt / terms.limit) : 1,
    },
  );

  return { net: state.stats.income - expenses, cash: after.stats.money, approval };
}

/** Plain-language risks of borrowing `amount`. An empty list means the loan looks safe. */
export function getLoanWarnings(state: GameState, amount: number): string[] {
  if (amount <= 0) return [];
  const now = forecast(state, 0);
  const next = forecast(state, amount);
  const warnings: string[] = [];

  if (next.net < 0) {
    const months = Math.floor(Math.max(0, next.cash) / -next.net);
    warnings.push(
      `Interest would leave you losing ${money(-next.net)} a month. ` +
      (months > 120
        ? 'Your cash would cover that for over 10 years, but the debt keeps costing you.'
        : `Your cash would cover that for about ${months} ${months === 1 ? 'month' : 'months'}. After that, services run at half strength.`),
    );
  }

  if (next.approval < 50) {
    warnings.push(
      now.approval >= 50
        ? `This would likely lose you the next election (about ${next.approval}% approval by then, compared with ${now.approval}% if you stop borrowing).`
        : `You're already on track to lose the next election, and this makes it worse (${now.approval}% to ${next.approval}%).`,
    );
  }

  return warnings;
}
