/**
 * Project filter (Phase 7, design-system.md §11): one category at a time; "All" (data-filter="") shows every card.
 * Cards are hidden with the `hidden` attribute, and a row with no visible card is hidden too, so no empty gap is left.
 * The modal (src/scripts/modal.ts) reads the visible cards for Previous / Next (G1).
 */

/** Ids of the project cards currently shown, in card order. */
export function visibleProjectIds(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>('#projects [data-project-id]'))
    .filter((card) => !card.hidden)
    .map((card) => card.dataset.projectId ?? '');
}

export function initProjectFilter(): void {
  const filters = document.querySelector<HTMLElement>('[data-project-filters]');
  if (!filters) return;
  const buttons = Array.from(filters.querySelectorAll<HTMLButtonElement>('button[data-filter]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('#projects [data-project-id]'));
  const groups = Array.from(document.querySelectorAll<HTMLElement>('#projects [data-project-group]'));

  const apply = (category: string) => {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    for (const card of cards) card.hidden = category !== '' && card.dataset.category !== category;
    for (const group of groups) group.hidden = !group.querySelector('[data-project-id]:not([hidden])');
  };

  filters.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-filter]');
    if (button) apply(button.dataset.filter ?? '');
  });
}
