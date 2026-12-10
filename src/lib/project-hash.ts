/**
 * URL hash for the project modal: "#project-{id}" (Phase 7). Used by the card links, the Experience chips,
 * deep links ("/#project-tidal-hcm") and browser Back / Forward.
 */
const PREFIX = 'project-';

export function projectHash(id: string): string {
  return `#${PREFIX}${id}`;
}

/** The project id in `hash`, or null when the hash is not a known project. */
export function parseProjectHash(hash: string, validIds: readonly string[]): string | null {
  let value = hash.startsWith('#') ? hash.slice(1) : hash;
  try {
    value = decodeURIComponent(value);
  } catch {
    return null;
  }
  if (!value.startsWith(PREFIX)) return null;
  const id = value.slice(PREFIX.length);
  return id !== '' && validIds.includes(id) ? id : null;
}
