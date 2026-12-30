'use client';

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AvailableUpdate, findUpdate, getUpdateChoice, installUpdate, setUpdateChoice, UPDATES_AVAILABLE } from '@/lib/updates';

/** Asks once whether to check for updates, then offers any new version */
export function UpdatePrompt() {
  const [asking, setAsking] = useState(false);
  const [update, setUpdate] = useState<AvailableUpdate | null>(null);
  const [status, setStatus] = useState('');

  // Being offline at launch is normal, so a failed check stays quiet
  const lookForUpdate = () => findUpdate().then(setUpdate).catch(console.warn);

  useEffect(() => {
    if (!UPDATES_AVAILABLE) return;
    const choice = getUpdateChoice();
    if (choice === 'on') lookForUpdate();
    else if (choice === null) requestAnimationFrame(() => setAsking(true));
  }, []);

  const answer = (choice: 'on' | 'off') => {
    setUpdateChoice(choice);
    setAsking(false);
    if (choice === 'on') lookForUpdate();
  };

  const install = async () => {
    if (!update) return;
    setStatus('Downloading...');
    try {
      await installUpdate(update);
    } catch (e) {
      console.error(e);
      setStatus('That did not work. You can try again later.');
    }
  };

  return (
    <>
      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Check for updates?</DialogTitle>
            <DialogDescription>
              IsoCity Plus can look on GitHub for a new version each time you open it. GitHub will see your IP
              address, like any website you visit. Nothing about you or your city is sent, and nothing installs
              without your OK. You can change this any time in Settings.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => answer('off')}>No thanks</Button>
            <Button onClick={() => answer('on')}>Yes, check</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={update !== null} onOpenChange={(open) => !open && setUpdate(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Version {update?.version} is ready</DialogTitle>
            <DialogDescription>
              The game will restart after it installs. Your saved cities stay put.
            </DialogDescription>
          </DialogHeader>
          {status && <p className="text-sm text-muted-foreground">{status}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setUpdate(null)}>Later</Button>
            <Button onClick={install}>Install and restart</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
