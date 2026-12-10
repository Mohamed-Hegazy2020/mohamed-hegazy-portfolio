/**
 * Build-time settings from environment variables (.env.example; never commit .env).
 * FORM_ENDPOINT: the Formspree form address (owner provides it — pre-launch task). It is public in the
 * page anyway (the form posts to it). Empty = the form shows the failure banner with the email link.
 */
export const FORM_ENDPOINT: string = (import.meta.env.PUBLIC_FORM_ENDPOINT ?? '').trim();
