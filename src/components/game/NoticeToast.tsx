'use client';

import React, { useState } from 'react';
import { useGame } from '@/context/GameContext';

/** Shows the newest city notice (elections, bridges) until it's dismissed. */
export function NoticeToast() {
  const { state } = useGame();
  const [dismissed, setDismissed] = useState('');
  const notice = state.notifications[0];
  if (!notice || notice.id === dismissed) return null;

  return (
    <div role="status" className="fixed left-1/2 top-24 z-40 w-80 max-w-[90vw] -translate-x-1/2 rounded-md border border-border bg-card/95 p-3 text-sm shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-medium">{notice.title}</div>
          <div className="text-muted-foreground">{notice.description}</div>
        </div>
        <button aria-label="Dismiss" className="text-muted-foreground hover:text-foreground" onClick={() => setDismissed(notice.id)}>✕</button>
      </div>
    </div>
  );
}
