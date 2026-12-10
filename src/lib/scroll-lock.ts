/**
 * Page scroll lock for the mobile menu (Phase 4) and the project modal (Phase 7).
 * - Uses overflow: hidden on <html>, so the scroll position is kept and nothing jumps.
 * - Adds padding for the scrollbar that disappears, so the layout does not shift sideways.
 * - Counts nested locks: the page only unlocks when every lock has been released.
 */
let locks = 0;
let saved: { overflow: string; paddingInlineEnd: string } | null = null;

export function lockScroll(): void {
  locks += 1;
  if (locks > 1) return;
  const root = document.documentElement;
  const scrollbar = window.innerWidth - root.clientWidth;
  saved = { overflow: root.style.overflow, paddingInlineEnd: root.style.paddingInlineEnd };
  root.style.overflow = 'hidden';
  if (scrollbar > 0) root.style.paddingInlineEnd = `${scrollbar}px`;
  root.dataset.scrollLocked = '';
}

export function unlockScroll(): void {
  if (locks === 0) return;
  locks -= 1;
  if (locks > 0) return;
  const root = document.documentElement;
  root.style.overflow = saved?.overflow ?? '';
  root.style.paddingInlineEnd = saved?.paddingInlineEnd ?? '';
  delete root.dataset.scrollLocked;
  saved = null;
}
