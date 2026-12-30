'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useGame } from '@/context/GameContext';
import { HUB } from '@/lib/hub';

/** Pops up when an airline offers to make the city its hub, or pulls out. */
export function HubDialog() {
  const { state, answerHub } = useGame();
  const hub = state.airlineHub;
  const offered = hub?.status === 'offered';
  if (!hub || (!offered && hub.status !== 'left')) return null;

  return (
    // Closing the window counts as "no"
    <Dialog open onOpenChange={(open) => !open && answerHub(false)}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {offered ? `${hub.airline} wants a hub in ${state.cityName}` : `${hub.airline} is leaving`}
          </DialogTitle>
          <DialogDescription>
            {offered
              ? `Your biggest airport would earn ${HUB.airportIncome}x as much and the city would grow faster. Expect a lot more smog and crime.`
              : 'The city no longer works as a hub. Check your airport, its ground links, taxes, debt and safety.'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          {offered ? (
            <>
              <Button variant="outline" onClick={() => answerHub(false)}>Not now</Button>
              <Button onClick={() => answerHub(true)}>Become a hub</Button>
            </>
          ) : (
            <Button onClick={() => answerHub(false)}>OK</Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
