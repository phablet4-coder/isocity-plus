// The desktop app can't count on cookies, so it keeps the chosen language here
const LOCALE_KEY = 'isocity-locale';

export function savedLocale(): string | null {
  return localStorage.getItem(LOCALE_KEY);
}

export function rememberLocale(code: string) {
  localStorage.setItem(LOCALE_KEY, code);
}
