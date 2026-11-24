import { parseBookingType } from '../lib/booking';

export type Embed = (url: string, container: HTMLElement) => void;

/**
 * Booking box: four radio cards. Selecting one shows that option's Calendly
 * calendar, or the fallback message when no Calendly link is set yet.
 */
export function initBookACall(root: HTMLElement, search: string, embed: Embed): void {
  const radios = [...root.querySelectorAll<HTMLElement>('[role="radio"]')];
  const container = root.querySelector<HTMLElement>('[data-embed]');
  const fallback = root.querySelector<HTMLElement>('[data-fallback]');
  if (!radios.length || !container) return;

  const select = (radio: HTMLElement, focus = false) => {
    for (const r of radios) {
      const on = r === radio;
      r.setAttribute('aria-checked', String(on));
      r.tabIndex = on ? 0 : -1;
    }
    if (focus) radio.focus();
    const url = radio.dataset.url?.trim() ?? '';
    container.replaceChildren();
    container.hidden = !url;
    if (fallback) fallback.hidden = Boolean(url);
    if (url) embed(url, container);
  };

  for (const radio of radios) {
    radio.addEventListener('click', () => select(radio));
    radio.addEventListener('keydown', (event) => {
      const i = radios.indexOf(radio);
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      select(radios[(i + step + radios.length) % radios.length], true);
    });
  }

  const wanted = parseBookingType(search);
  select(radios.find((r) => r.dataset.option === wanted) ?? radios[0]);
  if (new URLSearchParams(search).has('type')) root.scrollIntoView?.({ block: 'start' });
}

declare global {
  interface Window {
    Calendly?: { initInlineWidget(options: { url: string; parentElement: HTMLElement }): void };
  }
}

let calendlyScript: Promise<void> | undefined;

/** Load Calendly's widget script once, then render an inline calendar. */
export const calendlyEmbed: Embed = (url, container) => {
  calendlyScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Calendly failed to load'));
    document.head.append(script);
  });
  calendlyScript
    .then(() => window.Calendly?.initInlineWidget({ url, parentElement: container }))
    .catch(() => {
      container.innerHTML = `<p>The booking calendar didn't load. <a href="${encodeURI(url)}">Open it on Calendly</a>.</p>`;
    });
};
