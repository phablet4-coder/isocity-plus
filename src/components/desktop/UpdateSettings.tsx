'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { AvailableUpdate, findUpdate, getUpdateChoice, installUpdate, setUpdateChoice, UPDATES_AVAILABLE } from '@/lib/updates';

/** The update switch in Settings. Renders nothing on the website. */
export function UpdateSettings() {
  const [on, setOn] = useState(() => UPDATES_AVAILABLE && getUpdateChoice() === 'on');
  const [update, setUpdate] = useState<AvailableUpdate | null>(null);
  const [status, setStatus] = useState('');

  if (!UPDATES_AVAILABLE) return null;

  const toggle = (checked: boolean) => {
    setOn(checked);
    setUpdateChoice(checked ? 'on' : 'off');
  };

  const checkNow = async () => {
    setStatus('Checking...');
    try {
      const found = await findUpdate();
      setUpdate(found);
      setStatus(found ? `Version ${found.version} is available.` : 'You have the latest version.');
    } catch (e) {
      console.warn(e);
      setStatus('Could not reach GitHub. Try again later.');
    }
  };

  return (
    <div className="space-y-2">
      <label className="flex items-center justify-between gap-3 text-sm">
        Check GitHub for updates when the game opens
        <Switch checked={on} onCheckedChange={toggle} />
      </label>
      <Button variant="outline" className="w-full" onClick={update ? () => installUpdate(update).catch(() => setStatus('Install failed.')) : checkNow}>
        {update ? 'Install and restart' : 'Check now'}
      </Button>
      {status && <p className="text-xs text-muted-foreground">{status}</p>}
    </div>
  );
}
