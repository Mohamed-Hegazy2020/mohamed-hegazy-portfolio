/**
 * Browser wiring for the theme toggle. Rules live in src/lib/theme.ts.
 * - Click: switch theme, save it (I8: never fails if storage is blocked), update labels.
 * - No saved choice: keep following the system setting if it changes while the page is open.
 */
import { nextTheme, readStoredTheme, resolveTheme, storeTheme, type Theme } from '../lib/theme';

const root = document.documentElement;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function currentTheme(): Theme {
  return root.dataset.theme === 'dark' ? 'dark' : 'light';
}

function updateToggles(theme: Theme): void {
  document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((button) => {
    const label = theme === 'dark' ? button.dataset.labelToLight : button.dataset.labelToDark;
    if (label) button.setAttribute('aria-label', label);
  });
}

function applyTheme(theme: Theme): void {
  root.dataset.theme = theme;
  updateToggles(theme);
}

const stored = readStoredTheme(safeStorage());
let userChoice: Theme | null = stored === 'light' || stored === 'dark' ? stored : null;

document.querySelectorAll<HTMLElement>('[data-theme-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    const theme = nextTheme(currentTheme());
    userChoice = theme;
    storeTheme(safeStorage(), theme);
    applyTheme(theme);
  });
});

systemDark.addEventListener('change', (event) => {
  if (userChoice === null) applyTheme(resolveTheme(null, event.matches));
});

applyTheme(currentTheme());
