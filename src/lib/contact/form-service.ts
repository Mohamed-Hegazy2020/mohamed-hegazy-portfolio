/**
 * Sends the contact form (website-structure.md §3.8, decision D2 Formspree).
 * The form markup does not depend on the provider: a future own API (e.g. ASP.NET Core) only needs
 * another FormService. `send` never throws — every problem becomes { ok: false }, and the page then
 * shows the failure banner with the email link.
 */
export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}

export interface FormService {
  send(payload: ContactPayload): Promise<{ ok: boolean }>;
}

export function createFormspreeService(endpoint: string, fetchFn: typeof fetch = fetch): FormService {
  const url = endpoint.trim();
  return {
    async send({ name, email, message }) {
      if (!url) return { ok: false };
      try {
        const response = await fetchFn(url, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, message }),
        });
        return { ok: response.ok };
      } catch {
        return { ok: false };
      }
    },
  };
}
