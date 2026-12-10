/**
 * Project list helpers (Phase 7). Pure functions, shared by the build (cards) and the browser (filter, modal).
 * Card order = featured projects first (in `featuredProjects` order), then the rest in JSON order.
 */
import type { Project } from './content';

export function orderProjects(projects: readonly Project[], featured: readonly string[]): Project[] {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const first: Project[] = [];
  for (const id of featured) {
    const project = byId.get(id);
    if (project && !first.includes(project)) first.push(project);
  }
  return [...first, ...projects.filter((p) => !first.includes(p))];
}

/** `category` null = All. */
export function filterProjects(projects: readonly Project[], category: string | null): Project[] {
  return category === null ? [...projects] : projects.filter((p) => p.category === category);
}

/**
 * Previous / Next for the project modal (G1, answered 2026-12-10):
 * moves through `ids` (the projects the active filter shows) and wraps around at both ends.
 * Returns no buttons when the list has a single project or does not contain `id`
 * (the caller then passes all 7 ids instead).
 */
export function neighbours(ids: readonly string[], id: string): { prev: string | null; next: string | null } {
  const index = ids.indexOf(id);
  if (index === -1 || ids.length < 2) return { prev: null, next: null };
  return {
    prev: ids[(index - 1 + ids.length) % ids.length],
    next: ids[(index + 1) % ids.length],
  };
}
