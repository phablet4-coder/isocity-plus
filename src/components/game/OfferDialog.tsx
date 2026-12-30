'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useGame } from '@/context/GameContext';
import { getCreditTerms } from '@/lib/loans';
import { getOffer, getOfferPay, getTerminationFee } from '@/lib/offers';
import { PARTIES } from '@/lib/politics';
import { findOfferSite } from '@/lib/simulation';

const money = (v: number) => `$${v.toLocaleString()}`;

/** Pops up when someone wants to build a big project in the city. */
export function OfferDialog() {
  const { state, answerOffer } = useGame();
  const offer = getOffer(state.contracts?.pending);
  // One decision at a time: the airline goes first
  if (!offer || state.airlineHub?.status === 'offered') return null;

  const { gdp } = getCreditTerms(state);
  const hasRoom = findOfferSite(state, offer) !== null;
  const effects = Object.entries(offer.effects).map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(', ');
  const ruling = state.government?.party ?? 'moderate';

  return (
    // Closing the window counts as "no"
    <Dialog open onOpenChange={(open) => !open && answerOffer(false)}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Offer: {offer.name}</DialogTitle>
          <DialogDescription>{offer.pitch}</DialogDescription>
        </DialogHeader>
        <div className="space-y-1 text-sm">
          <div>Pays the city <span className="font-mono text-green-400">{money(getOfferPay(offer, gdp))}</span> a month</div>
          <div>Effect: {effects}{offer.permanent && ' (permanent, even if you cancel)'}</div>
          <div>
            Approval cost:{' '}
            {(Object.keys(PARTIES) as (keyof typeof PARTIES)[]).map(p => (
              <span key={p} className={p === ruling ? 'font-bold text-white' : 'text-muted-foreground'}>
                {PARTIES[p].name} -{offer.politics[p]}{' '}
              </span>
            ))}
          </div>
          <div className="text-amber-400">
            It gets built at a random spot and you can&apos;t move or bulldoze it. Cancelling costs 125% of your best
            GDP since signing (at least {money(getTerminationFee(gdp))}).
          </div>
          <div className="text-muted-foreground">
            Let the city slide well below {offer.requires} for two elections and it walks: a fine of 150% of GDP and the land is ruined.
          </div>
          {!hasRoom && <div className="text-red-400">There is no open land big enough for it.</div>}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => answerOffer(false)}>Turn it down</Button>
          <Button disabled={!hasRoom} onClick={() => answerOffer(true)}>Accept</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
