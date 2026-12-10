/**
 * Scroll-spy (website-structure.md §2.1, plan I7): the nav link of the section in view gets aria-current="true"
 * (desktop links and mobile menu links). IntersectionObserver only — no scroll listener.
 *
 * "In view" = the section that crosses a thin line 30 % down the viewport.
 * - Over the Hero (#home): no link is active.
 * - Over Education: Contact is active (Education has no nav link; it sits just before Contact).
 * - Between sections or below the last one: the last active link stays.
 */
const ALIASES: Record<string, string> = { education: 'contact' };

const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-spy-link]'));
const targets = new Set(links.map((link) => link.dataset.spyLink));
const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));

function linkFor(sectionId: string): string | null {
  const id = ALIASES[sectionId] ?? sectionId;
  return targets.has(id) ? id : null;
}

function setActive(target: string | null): void {
  for (const link of links) {
    if (link.dataset.spyLink === target) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

if (links.length > 0 && sections.length > 0) {
  const crossing = new Set<HTMLElement>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) crossing.add(entry.target as HTMLElement);
        else crossing.delete(entry.target as HTMLElement);
      }
      // Two sections can touch the line at their shared edge: the later one (in page order) wins.
      const current = sections.filter((section) => crossing.has(section)).pop();
      if (current) setActive(linkFor(current.id));
    },
    { rootMargin: '-30% 0px -69% 0px' },
  );

  sections.forEach((section) => observer.observe(section));
}
