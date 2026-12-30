// Update checks for the desktop app. Nothing here contacts GitHub unless the
// player has said yes. The website build never does.

export const IS_DESKTOP = process.env.NEXT_PUBLIC_DESKTOP === '1';
/** Only release builds carry a signing key, so only they can update */
export const UPDATES_AVAILABLE = IS_DESKTOP && process.env.NEXT_PUBLIC_UPDATES === '1';
export const RELEASES_URL = 'https://github.com/phablet4-coder/isocity-plus/releases';

const CHOICE_KEY = 'isocity-update-check';

export type UpdateChoice = 'on' | 'off' | null;

export function getUpdateChoice(): UpdateChoice {
  const saved = localStorage.getItem(CHOICE_KEY);
  return saved === 'on' || saved === 'off' ? saved : null;
}

export function setUpdateChoice(choice: 'on' | 'off') {
  localStorage.setItem(CHOICE_KEY, choice);
}

/** Ask GitHub for a newer version. Returns null when this one is current. */
export async function findUpdate() {
  const { check } = await import('@tauri-apps/plugin-updater');
  return check();
}

export type AvailableUpdate = NonNullable<Awaited<ReturnType<typeof findUpdate>>>;

export async function installUpdate(update: AvailableUpdate) {
  await update.downloadAndInstall();
  const { relaunch } = await import('@tauri-apps/plugin-process');
  await relaunch();
}
