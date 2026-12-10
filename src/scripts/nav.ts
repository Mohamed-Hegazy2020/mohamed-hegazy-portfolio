/**
 * Navbar behaviour (design-system.md §9):
 * - Bottom border after scrolling 8 px (IntersectionObserver on the top sentinel; no scroll listener).
 * - Mobile menu: open/close with the menu button; aria-expanded and the label follow the state.
 *   While open: focus is trapped in the navbar (bar + panel), page scroll is locked, the page is dimmed.
 *   Closes on: the same button (✕), Escape, a link tap, a tap on the dimmed page, or growing to desktop size.
 */
import { focusableIn, trapFocus } from '../lib/focus-trap';
import { lockScroll, unlockScroll } from '../lib/scroll-lock';

const navbar = document.querySelector<HTMLElement>('[data-navbar]');
const sentinel = document.querySelector<HTMLElement>('[data-nav-sentinel]');
const button = document.querySelector<HTMLButtonElement>('[data-menu-button]');
const panel = document.querySelector<HTMLElement>('[data-mobile-menu]');
const overlay = document.querySelector<HTMLElement>('[data-nav-overlay]');
const desktop = window.matchMedia('(min-width: 1024px)');

if (navbar && sentinel) {
  // The root is moved down 1 px, so the 8 px sentinel stops intersecting exactly when the page has scrolled 8 px.
  new IntersectionObserver(
    ([entry]) => {
      navbar.toggleAttribute('data-scrolled', !entry.isIntersecting);
    },
    { rootMargin: '-1px 0px 0px 0px' },
  ).observe(sentinel);
}

if (navbar && button && panel && overlay) {
  let releaseFocus: (() => void) | null = null;
  const isOpen = () => navbar.hasAttribute('data-menu-open');

  const setButtonState = (open: boolean) => {
    button.setAttribute('aria-expanded', String(open));
    const label = open ? button.dataset.labelClose : button.dataset.labelOpen;
    if (label) button.setAttribute('aria-label', label);
  };

  const open = () => {
    if (isOpen()) return;
    navbar.setAttribute('data-menu-open', '');
    overlay.setAttribute('data-open', '');
    setButtonState(true);
    lockScroll();
    releaseFocus = trapFocus(navbar);
    // The panel turns visible at once (visibility has no delay when opening), so it can take focus now.
    focusableIn(panel)[0]?.focus();
  };

  const close = (returnFocus: boolean) => {
    if (!isOpen()) return;
    navbar.removeAttribute('data-menu-open');
    overlay.removeAttribute('data-open');
    setButtonState(false);
    releaseFocus?.();
    releaseFocus = null;
    unlockScroll();
    if (returnFocus) button.focus();
  };

  button.addEventListener('click', () => (isOpen() ? close(true) : open()));
  overlay.addEventListener('click', () => close(true));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close(true);
    }
  });

  // Any link in the open menu (or the logo) closes it first; the scroll lock is gone before the browser follows the link.
  navbar.addEventListener('click', (event) => {
    const link = (event.target as Element).closest('a');
    if (!link || !isOpen()) return;
    close(false);
    // Keyboard users continue from the section they chose instead of a hidden menu link.
    const hash = link.getAttribute('href');
    if (hash?.startsWith('#') && hash.length > 1) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.setAttribute('data-nav-target', '');
        target.focus({ preventScroll: true });
      }
    }
  });

  desktop.addEventListener('change', (event) => {
    if (event.matches) close(false);
  });
}
