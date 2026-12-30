'use client';

import React, { ComponentProps, useEffect, useState } from 'react';
import loadTranslations from '@/loadTranslations';
import gtConfig from '../../../gt.config.json';
import { savedLocale } from '@/lib/desktopLocale';
import { UpdatePrompt } from './UpdatePrompt';

// The same copy of the provider that gt-next's own components read from. A
// plain `import` loads a second copy, and the game can't see its translations.
const { ClientProvider } = require('gt-react/client') as typeof import('gt-react/client');

type ProviderProps = ComponentProps<typeof ClientProvider>;

/**
 * On the website a server picks the language and loads its words. The desktop
 * app has no server, so this does the same job in the window.
 */
async function languageProps() {
  const { locales, defaultLocale } = gtConfig;
  const wanted = [savedLocale(), ...navigator.languages];
  const locale =
    wanted.map((w) => locales.find((l) => l === w) || locales.find((l) => l === w?.split('-')[0])).find(Boolean) ||
    defaultLocale;
  const translationRequired = locale !== defaultLocale;
  return {
    locale,
    locales,
    defaultLocale,
    translations: translationRequired ? await loadTranslations(locale) : {},
    translationRequired,
  };
}

export function DesktopShell({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Awaited<ReturnType<typeof languageProps>> | null>(null);

  useEffect(() => {
    languageProps().then(setLanguage);
  }, []);

  // Links to other sites open in the player's own browser
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[target="_blank"]') as HTMLAnchorElement | null;
      if (!link || !link.href.startsWith('https://')) return;
      e.preventDefault();
      import('@tauri-apps/plugin-opener').then(({ openUrl }) => openUrl(link.href)).catch(console.warn);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  if (!language) return null;

  const props = {
    ...language,
    dictionary: {},
    dictionaryTranslations: {},
    dialectTranslationRequired: false,
    renderSettings: { method: 'default' },
    developmentApiEnabled: false,
    environment: 'production',
  } as unknown as ProviderProps;

  return (
    <ClientProvider {...props}>
      {children}
      <UpdatePrompt />
    </ClientProvider>
  );
}
