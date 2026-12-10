/**
 * Project modal (Phase 7; website-structure.md §5; design-system.md §17).
 * - Opens from any link to "#project-{id}" (project cards, Experience chips) and from a deep link on page load.
 * - Opening from a link PUSHES "#project-{id}", so browser Back closes the modal and Forward reopens it.
 *   Previous / Next REPLACE the entry (one Back always closes the modal).
 * - Close (×, Esc, click on the dimmed page): history.back() only if this page pushed the entry;
 *   otherwise the hash is removed with replaceState (a deep link never sends the visitor off the site).
 * - While open: focus moves into the dialog and is trapped, the page behind is inert and does not scroll.
 *   On close, focus returns to the element that opened it (or the project's card when opened by a deep link).
 * - Previous / Next (G1): wrap around; only through the cards the filter shows; all 7 when the open project is
 *   hidden by the filter; no buttons when only one project is shown.
 */
import { trapFocus } from '../lib/focus-trap';
import { parseProjectHash, projectHash } from '../lib/project-hash';
import { neighbours } from '../lib/projects';
import { lockScroll, unlockScroll } from '../lib/scroll-lock';
import { visibleProjectIds } from './projects';

interface ModalProject {
  id: string;
  name: string;
  category: string;
  description: string;
  capabilities: string[];
  businessPurpose: string;
  role: string;
  period: string;
  company: string;
}

interface ModalData {
  projects: ModalProject[];
  labels: { previous: string; next: string };
}

interface ModalState {
  project?: string;
  /** True when this page pushed the history entry (so Back returns to the page without the modal). */
  pushed?: boolean;
}

export function initProjectModal(): void {
  const dialog = document.querySelector<HTMLElement>('[data-modal]');
  const overlay = document.querySelector<HTMLElement>('[data-modal-overlay]');
  const source = document.getElementById('project-data');
  const checkTemplate = document.querySelector<HTMLTemplateElement>('template[data-modal-check]');
  if (!dialog || !overlay || !source || !checkTemplate) return;

  const data = JSON.parse(source.textContent ?? '{}') as ModalData;
  const byId = new Map(data.projects.map((p) => [p.id, p]));
  const allIds = data.projects.map((p) => p.id);

  const q = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const el = {
    category: q('[data-modal-category]'),
    title: q('[data-modal-title]'),
    meta: q('[data-modal-meta]'),
    description: q('[data-modal-description]'),
    capabilities: q<HTMLUListElement>('[data-modal-capabilities]'),
    purpose: q('[data-modal-purpose]'),
    body: q('[data-modal-body]'),
    prev: q<HTMLButtonElement>('[data-modal-prev]'),
    prevName: q('[data-modal-prev-name]'),
    next: q<HTMLButtonElement>('[data-modal-next]'),
    nextName: q('[data-modal-next-name]'),
    close: q<HTMLButtonElement>('[data-modal-close]'),
  };

  let currentId: string | null = null;
  let opener: HTMLElement | null = null;
  let releaseTrap: (() => void) | null = null;
  let inerted: HTMLElement[] = [];

  const state = (): ModalState => (history.state && typeof history.state === 'object' ? (history.state as ModalState) : {});
  const urlWithoutHash = () => `${location.pathname}${location.search}`;

  function navIds(id: string): string[] {
    const visible = visibleProjectIds();
    return visible.includes(id) ? visible : allIds;
  }

  function setNav(button: HTMLButtonElement, nameEl: HTMLElement, id: string | null, word: string) {
    button.hidden = id === null;
    button.dataset.target = id ?? '';
    const name = id ? (byId.get(id)?.name ?? '') : '';
    nameEl.textContent = name;
    if (id) button.setAttribute('aria-label', `${word}: ${name}`);
    else button.removeAttribute('aria-label');
  }

  function render(id: string) {
    const p = byId.get(id);
    if (!p) return;
    currentId = id;
    el.category.textContent = p.category;
    el.title.textContent = p.name;
    el.meta.textContent = `${p.role} · ${p.period} · ${p.company}`;
    el.description.textContent = p.description;
    el.purpose.textContent = p.businessPurpose;
    el.capabilities.replaceChildren(
      ...p.capabilities.map((text) => {
        const li = document.createElement('li');
        const label = document.createElement('span');
        label.textContent = text;
        li.append(checkTemplate!.content.cloneNode(true), label);
        return li;
      }),
    );
    const { prev, next } = neighbours(navIds(id), id);
    setNav(el.prev, el.prevName, prev, data.labels.previous);
    setNav(el.next, el.nextName, next, data.labels.next);
    el.body.scrollTop = 0;
  }

  function isOpen() {
    return dialog!.hasAttribute('data-open');
  }

  function show(id: string, from: HTMLElement | null) {
    render(id);
    if (isOpen()) return;
    opener = from;
    inerted = Array.from(document.body.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child !== dialog && child !== overlay && !child.inert && child.tagName !== 'SCRIPT',
    );
    for (const child of inerted) child.inert = true;
    lockScroll();
    overlay!.setAttribute('data-open', '');
    dialog!.setAttribute('data-open', '');
    releaseTrap = trapFocus(dialog!);
    dialog!.focus({ preventScroll: true });
  }

  function hide() {
    if (!isOpen()) return;
    dialog!.removeAttribute('data-open');
    overlay!.removeAttribute('data-open');
    releaseTrap?.();
    releaseTrap = null;
    for (const child of inerted) child.inert = false;
    inerted = [];
    unlockScroll();

    const card = currentId ? document.querySelector<HTMLElement>(`#projects a[href="${projectHash(currentId)}"]`) : null;
    const target = [opener, card].find((t) => t && t.isConnected && t.getClientRects().length > 0);
    target?.focus({ preventScroll: true });
    opener = null;
    currentId = null;
  }

  function open(id: string, from: HTMLElement) {
    if (isOpen()) {
      go(id);
      return;
    }
    history.pushState({ project: id, pushed: true } satisfies ModalState, '', projectHash(id));
    show(id, from);
  }

  function go(id: string) {
    history.replaceState({ ...state(), project: id } satisfies ModalState, '', projectHash(id));
    render(id);
    dialog!.focus({ preventScroll: true });
  }

  function requestClose() {
    if (!isOpen()) return;
    if (state().pushed) {
      history.back(); // popstate closes the modal
    } else {
      history.replaceState(null, '', urlWithoutHash());
      hide();
    }
  }

  // Links to a project: cards and Experience chips. Modified clicks (new tab / window) keep the browser default.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#project-"]');
    if (!link) return;
    const id = parseProjectHash(link.getAttribute('href') ?? '', allIds);
    if (!id) return;
    event.preventDefault();
    open(id, link);
  });

  el.close.addEventListener('click', requestClose);
  overlay.addEventListener('click', requestClose);
  el.prev.addEventListener('click', () => el.prev.dataset.target && go(el.prev.dataset.target));
  el.next.addEventListener('click', () => el.next.dataset.target && go(el.next.dataset.target));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      requestClose();
    }
  });

  // Back / Forward (and a hash typed into the address bar).
  window.addEventListener('popstate', () => {
    const id = parseProjectHash(location.hash, allIds);
    if (id) show(id, opener);
    else hide();
  });

  // Deep link: "/#project-tidal-hcm" opens the modal on load (an unknown id opens nothing).
  const initial = parseProjectHash(location.hash, allIds);
  if (initial) show(initial, null);
}
