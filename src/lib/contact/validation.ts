/**
 * Contact form rules (website-structure.md §3.8; plan Phase 9). Pure functions, no DOM.
 * The returned field key picks the approved message in ui.contact.errors[key].
 * Length limits (100 / 2000) are enforced with `maxlength` in the markup (plan I5), not here.
 */
export type ContactField = 'name' | 'email' | 'message';
export type ContactInput = Record<ContactField, string> & { honeypot: string };

export const CONTACT_FIELDS: readonly ContactField[] = ['name', 'email', 'message'];
export const MESSAGE_MIN_LENGTH = 10;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns the field key when `value` is invalid for `field`, otherwise null. */
export function validateField(field: ContactField, value: string): ContactField | null {
  const trimmed = value.trim();
  switch (field) {
    case 'name':
      return trimmed.length > 0 ? null : 'name';
    case 'email':
      return EMAIL_PATTERN.test(trimmed) ? null : 'email';
    case 'message':
      return trimmed.length >= MESSAGE_MIN_LENGTH ? null : 'message';
  }
}

/** Every invalid field of the form (empty object = valid). The honeypot is handled by the form script. */
export function validateContact(input: ContactInput): Partial<Record<ContactField, true>> {
  const errors: Partial<Record<ContactField, true>> = {};
  for (const field of CONTACT_FIELDS) {
    if (validateField(field, input[field])) errors[field] = true;
  }
  return errors;
}
