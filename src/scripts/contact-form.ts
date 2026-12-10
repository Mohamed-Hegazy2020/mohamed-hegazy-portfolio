/**
 * Contact form behaviour (website-structure.md §3.8; design-system.md §12; plan Phase 9, I6).
 * - Validation on submit (focus the first invalid field) and when leaving a field the visitor has typed in.
 *   An error clears as soon as the field becomes valid.
 * - Sending: button disabled, "Sending…" + spinner, width kept; a second submit is ignored.
 * - Success → the success box replaces the form (role="status"). Failure → banner above the button with
 *   the email link (role="alert"); the typed text stays and the button works again.
 * - Honeypot filled (a bot) → success shown, nothing sent (I6).
 * The endpoint is read from the form's `action`, so the markup decides the provider (Formspree today).
 */
import { createFormspreeService, type FormService } from '../lib/contact/form-service';
import { CONTACT_FIELDS, validateField, type ContactField } from '../lib/contact/validation';

type Control = HTMLInputElement | HTMLTextAreaElement;

export function initContactForm(service?: FormService): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const card = form.parentElement!;
  const sender = service ?? createFormspreeService(form.getAttribute('action') ?? '');

  const controls = new Map<ContactField, Control>();
  for (const field of CONTACT_FIELDS) {
    const control = form.querySelector<Control>(`[data-contact-field="${field}"]`);
    if (control) controls.set(field, control);
  }
  const honeypot = form.querySelector<HTMLInputElement>('[data-contact-honeypot]');
  const submit = form.querySelector<HTMLButtonElement>('[data-contact-submit]');
  const submitLabel = submit?.querySelector<HTMLElement>('.btn__label');
  const alertBox = form.querySelector<HTMLElement>('[data-contact-alert]');
  const statusBox = card.querySelector<HTMLElement>('[data-contact-status]');
  const successTemplate = card.querySelector<HTMLTemplateElement>('template[data-contact-success]');
  const failureTemplate = card.querySelector<HTMLTemplateElement>('template[data-contact-failure]');
  const sendingText = card.querySelector<HTMLElement>('[data-contact-sending]')?.textContent ?? '';
  if (!submit || !submitLabel || !alertBox || !statusBox || !successTemplate || !failureTemplate) return;

  const idleText = submitLabel.textContent ?? '';
  const edited = new Set<ContactField>();
  let sending = false;

  // JavaScript takes over validation (the browser's own checks stay for visitors without JavaScript).
  form.noValidate = true;

  function setError(field: ContactField, invalid: boolean): void {
    const control = controls.get(field);
    const message = form!.querySelector<HTMLElement>(`#contact-${field}-error`);
    if (!control || !message) return;
    message.hidden = !invalid;
    if (invalid) {
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-describedby', message.id);
    } else {
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
    }
  }

  function check(field: ContactField): boolean {
    const invalid = validateField(field, controls.get(field)?.value ?? '') !== null;
    setError(field, invalid);
    return !invalid;
  }

  function setSending(on: boolean): void {
    sending = on;
    if (on) {
      submit!.style.minInlineSize = `${submit!.getBoundingClientRect().width}px`;
      submitLabel!.textContent = sendingText;
      submit!.dataset.loading = 'true';
      submit!.disabled = true;
    } else {
      submit!.disabled = false;
      delete submit!.dataset.loading;
      submitLabel!.textContent = idleText;
      submit!.style.minInlineSize = '';
    }
  }

  function showFailure(): void {
    alertBox!.replaceChildren(failureTemplate!.content.cloneNode(true));
  }

  function showSuccess(): void {
    alertBox!.replaceChildren();
    form!.hidden = true;
    statusBox!.replaceChildren(successTemplate!.content.cloneNode(true));
    statusBox!.querySelector<HTMLElement>('[tabindex="-1"]')?.focus();
  }

  for (const [field, control] of controls) {
    control.addEventListener('input', () => {
      edited.add(field);
      // Clear (or update) an error that is already shown while the visitor fixes it.
      if (control.getAttribute('aria-invalid') === 'true') check(field);
    });
    control.addEventListener('blur', () => {
      if (edited.has(field)) check(field);
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;

    let firstInvalid: Control | undefined;
    for (const field of CONTACT_FIELDS) {
      if (!check(field) && !firstInvalid) firstInvalid = controls.get(field);
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    alertBox.replaceChildren();
    if (honeypot && honeypot.value.trim() !== '') {
      showSuccess();
      return;
    }

    setSending(true);
    const { ok } = await sender.send({
      name: controls.get('name')!.value.trim(),
      email: controls.get('email')!.value.trim(),
      message: controls.get('message')!.value.trim(),
    });
    setSending(false);

    if (ok) {
      showSuccess();
    } else {
      showFailure();
      if (document.activeElement === document.body || document.activeElement === null) submit.focus();
    }
  });

  form.dataset.ready = 'true';
}
