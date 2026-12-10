/**
 * Light / dark theme rules (design-system.md §18, decision I8).
 * Pure functions only — the DOM wiring is in src/scripts/theme-toggle.ts.
 *
 * NOTE: BaseLayout.astro has an inline copy of resolveTheme() that runs in <head>
 * before the first paint (no flash). Keep both in sync.
 */

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'mh-theme';

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark';
}

/** A valid saved choice wins; otherwise follow the system setting. */
export function resolveTheme(stored: string | null, systemPrefersDark: boolean): Theme {
  if (isTheme(stored)) return stored;
  return systemPrefersDark ? 'dark' : 'light';
}

export function nextTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

/** Returns null when nothing is saved or storage is blocked (some private-browsing modes). */
export function readStoredTheme(storage: Pick<Storage, 'getItem'> | null): string | null {
  try {
    return storage?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

/** Saves the choice; silently does nothing when storage is blocked. */
export function storeTheme(storage: Pick<Storage, 'setItem'> | null, theme: Theme): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* storage blocked: the choice lasts until the page is closed */
  }
}
